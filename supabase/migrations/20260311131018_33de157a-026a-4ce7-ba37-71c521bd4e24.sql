
-- 1. CRITICAL: Restrict profiles SELECT - only owner can see email
DROP POLICY IF EXISTS "Anon can view limited profiles" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated can view profiles" ON public.profiles;

-- Anon sees profiles but not email (via profiles_public view only)
-- No direct anon SELECT on profiles table
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Anon gets limited data via profiles_public view (no email)
-- Grant anon SELECT on the view
GRANT SELECT ON public.profiles_public TO anon;
GRANT SELECT ON public.profiles_public TO authenticated;

-- 2. CRITICAL: Remove anon access to affiliates table (use affiliates_public view)
DROP POLICY IF EXISTS "Anon can check affiliate codes" ON public.affiliates;

GRANT SELECT ON public.affiliates_public TO anon;
GRANT SELECT ON public.affiliates_public TO authenticated;

-- 3. CRITICAL: Remove user INSERT on spin_credits (only server/admin can insert)
DROP POLICY IF EXISTS "System can insert credits" ON public.spin_credits;

-- 4. CRITICAL: Remove user INSERT on spin_results (will use server-side function)
DROP POLICY IF EXISTS "Users insert own results" ON public.spin_results;

-- 5. WARN: Restrict pix_accounts SELECT to admins only
DROP POLICY IF EXISTS "Authenticated can view active pix accounts" ON public.pix_accounts;

CREATE POLICY "Admins can view pix accounts"
  ON public.pix_accounts FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

GRANT SELECT ON public.pix_accounts_public TO anon;
GRANT SELECT ON public.pix_accounts_public TO authenticated;

-- 6. WARN: Restrict coupons to authenticated only + lookup function
DROP POLICY IF EXISTS "Coupons viewable by everyone" ON public.coupons;

CREATE POLICY "Authenticated can view coupons"
  ON public.coupons FOR SELECT
  TO authenticated
  USING (true);

-- 7. WARN: Remove anon/auth direct SELECT on number_reservations (use view)
DROP POLICY IF EXISTS "Anon can view reservations" ON public.number_reservations;
DROP POLICY IF EXISTS "Authenticated can view reservations" ON public.number_reservations;

CREATE POLICY "Authenticated can view reservations via view"
  ON public.number_reservations FOR SELECT
  TO authenticated
  USING (true);

GRANT SELECT ON public.number_reservations_public TO anon;
GRANT SELECT ON public.number_reservations_public TO authenticated;

-- 8. Create secure spin function that handles credit + result atomically
CREATE OR REPLACE FUNCTION public.execute_spin(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_credit_id uuid;
  v_current_credits integer;
  v_prize_record RECORD;
  v_total_weight integer;
  v_rand integer;
  v_cumulative integer := 0;
  v_result_id uuid;
BEGIN
  -- Verify caller is the user
  IF auth.uid() != p_user_id THEN
    RETURN jsonb_build_object('error', 'Unauthorized');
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
      -- Insert result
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

  -- Fallback (shouldn't happen)
  RETURN jsonb_build_object('error', 'no_prize_selected');
END;
$$;
