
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
    RETURN jsonb_build_object('error', 'Unauthorized');
  END IF;

  -- Rate limiting: max 10 spins per minute
  SELECT COUNT(*) INTO v_recent_spins
  FROM spin_results
  WHERE user_id = p_user_id
    AND created_at > now() - interval '1 minute';

  IF v_recent_spins >= 10 THEN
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

-- Index for rate limiting performance
CREATE INDEX IF NOT EXISTS idx_spin_results_user_created ON spin_results (user_id, created_at DESC);
