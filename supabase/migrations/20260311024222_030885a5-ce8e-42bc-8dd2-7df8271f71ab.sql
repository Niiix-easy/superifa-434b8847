
-- Create a secure function for spinning the roulette
-- This prevents client-side credit manipulation
CREATE OR REPLACE FUNCTION public.use_spin_credit(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_credit_id uuid;
  v_current_credits integer;
  v_remaining integer;
BEGIN
  -- Find a credit row with available credits
  SELECT id, credits INTO v_credit_id, v_current_credits
  FROM spin_credits
  WHERE user_id = p_user_id AND credits > 0
  ORDER BY created_at ASC
  LIMIT 1
  FOR UPDATE;

  IF v_credit_id IS NULL THEN
    RETURN -1; -- No credits available
  END IF;

  v_remaining := v_current_credits - 1;

  UPDATE spin_credits
  SET credits = v_remaining, updated_at = now()
  WHERE id = v_credit_id;

  RETURN v_remaining;
END;
$$;
