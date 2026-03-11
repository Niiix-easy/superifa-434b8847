
-- Add blocked_until column to spin_credits for auto-blocking
ALTER TABLE public.spin_credits ADD COLUMN IF NOT EXISTS blocked_until timestamptz DEFAULT NULL;

-- Update execute_spin to auto-block abusers (5+ rate limits in 1 hour)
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
  v_recent_abuse integer;
  v_blocked_until timestamptz;
BEGIN
  -- Verify caller is the user
  IF auth.uid() != p_user_id THEN
    INSERT INTO spin_abuse_logs (user_id, event_type, details)
    VALUES (COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'), 'unauthorized', 
      jsonb_build_object('attempted_user_id', p_user_id));
    RETURN jsonb_build_object('error', 'Unauthorized');
  END IF;

  -- Check if user is auto-blocked
  SELECT MAX(blocked_until) INTO v_blocked_until
  FROM spin_credits
  WHERE user_id = p_user_id AND blocked_until > now();

  IF v_blocked_until IS NOT NULL THEN
    RETURN jsonb_build_object(
      'error', 'blocked',
      'message', 'Sua conta foi temporariamente bloqueada por excesso de tentativas. Tente novamente após ' || to_char(v_blocked_until, 'HH24:MI'),
      'blocked_until', v_blocked_until
    );
  END IF;

  -- Rate limiting: max 10 spins per minute
  SELECT COUNT(*) INTO v_recent_spins
  FROM spin_results
  WHERE user_id = p_user_id
    AND created_at > now() - interval '1 minute';

  IF v_recent_spins >= 10 THEN
    -- Check how many rate limit events in last hour
    SELECT COUNT(*) INTO v_recent_abuse
    FROM spin_abuse_logs
    WHERE user_id = p_user_id
      AND event_type = 'rate_limited'
      AND created_at > now() - interval '1 hour';

    -- Auto-block if 5+ rate limit events in last hour
    IF v_recent_abuse >= 4 THEN
      -- Block for 1 hour
      UPDATE spin_credits
      SET blocked_until = now() + interval '1 hour'
      WHERE user_id = p_user_id;

      INSERT INTO spin_abuse_logs (user_id, event_type, details)
      VALUES (p_user_id, 'auto_blocked', 
        jsonb_build_object('reason', 'Exceeded 5 rate limits in 1 hour', 'blocked_until', now() + interval '1 hour', 'abuse_count', v_recent_abuse + 1));

      RETURN jsonb_build_object(
        'error', 'blocked',
        'message', 'Sua conta foi temporariamente bloqueada por excesso de tentativas. Tente novamente em 1 hora.',
        'blocked_until', now() + interval '1 hour'
      );
    END IF;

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
