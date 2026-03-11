
-- 1. Create a public view for spin results (winners only, no sensitive data)
CREATE OR REPLACE VIEW public.spin_results_public AS
SELECT id, prize_id, prize_label, prize_type, user_id, created_at
FROM public.spin_results
WHERE prize_type != 'none';

-- Grant access to the view
GRANT SELECT ON public.spin_results_public TO anon, authenticated;

-- 2. Create abuse monitoring table
CREATE TABLE IF NOT EXISTS public.spin_abuse_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  event_type text NOT NULL DEFAULT 'rate_limited',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.spin_abuse_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view abuse logs
CREATE POLICY "Admins can view abuse logs"
  ON public.spin_abuse_logs FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only server (SECURITY DEFINER functions) can insert
CREATE POLICY "Server can insert abuse logs"
  ON public.spin_abuse_logs FOR INSERT
  TO authenticated
  WITH CHECK (false);

-- Index for admin queries
CREATE INDEX idx_spin_abuse_logs_created ON public.spin_abuse_logs (created_at DESC);
CREATE INDEX idx_spin_abuse_logs_user ON public.spin_abuse_logs (user_id, created_at DESC);

-- 3. Update execute_spin to log abuse attempts
CREATE OR REPLACE FUNCTION public.execute_spin(p_user_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_credit_id uuid;
  v_current_credits integer;
  v_prize_record RECORD;
  v_total_weight integer;
  v_rand integer;
  v_cumulative integer := 0;
  v_result_id uuid;
  v_recent_spins integer;
BEGIN
  -- Verify caller is the user
  IF auth.uid() != p_user_id THEN
    INSERT INTO spin_abuse_logs (user_id, event_type, details)
    VALUES (COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'), 'unauthorized', 
      jsonb_build_object('attempted_user_id', p_user_id));
    RETURN jsonb_build_object('error', 'Unauthorized');
  END IF;

  -- Rate limiting: max 10 spins per minute
  SELECT COUNT(*) INTO v_recent_spins
  FROM spin_results
  WHERE user_id = p_user_id
    AND created_at > now() - interval '1 minute';

  IF v_recent_spins >= 10 THEN
    INSERT INTO spin_abuse_logs (user_id, event_type, details)
    VALUES (p_user_id, 'rate_limited', 
      jsonb_build_object('recent_spins', v_recent_spins));
    RETURN jsonb_build_object('error', 'rate_limited', 'message', 'Muitos giros em pouco tempo. Aguarde um momento.');
  END IF;

  -- Find and lock a credit row
  SELECT id, credits INTO v_credit_id, v_current_credits
  FROM spin_credits
  WHERE user_id = p_user_id AND credits > 0
  ORDER BY created_at ASC
  LIMIT 1
  FOR UPDATE;

  IF v_credit_id IS NULL THEN
    RETURN jsonb_build_object('error', 'no_credits');
  END IF;

  -- Decrement credit
  UPDATE spin_credits
  SET credits = v_current_credits - 1, updated_at = now()
  WHERE id = v_credit_id;

  -- Weighted random prize selection
  SELECT COALESCE(SUM(weight), 0) INTO v_total_weight
  FROM spin_prizes WHERE is_active = true;

  IF v_total_weight = 0 THEN
    RETURN jsonb_build_object('error', 'no_prizes');
  END IF;

  v_rand := floor(random() * v_total_weight)::integer;

  FOR v_prize_record IN
    SELECT * FROM spin_prizes WHERE is_active = true ORDER BY weight DESC
  LOOP
    v_cumulative := v_cumulative + v_prize_record.weight;
    IF v_rand < v_cumulative THEN
      INSERT INTO spin_results (user_id, prize_id, prize_label, prize_type, prize_value)
      VALUES (p_user_id, v_prize_record.id, v_prize_record.label, v_prize_record.type, v_prize_record.value)
      RETURNING id INTO v_result_id;

      RETURN jsonb_build_object(
        'id', v_prize_record.id,
        'label', v_prize_record.label,
        'type', v_prize_record.type,
        'color', v_prize_record.color,
        'value', v_prize_record.value,
        'result_id', v_result_id
      );
    END IF;
  END LOOP;

  RETURN jsonb_build_object('error', 'no_prize_selected');
END;
$function$;
