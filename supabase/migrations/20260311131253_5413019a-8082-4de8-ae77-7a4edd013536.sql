
-- 1. CRITICAL: Remove user UPDATE on spin_credits entirely (server function handles it)
DROP POLICY IF EXISTS "Users can only decrement own credits" ON public.spin_credits;

-- 2. WARN: Restrict number_reservations to admins only
DROP POLICY IF EXISTS "Authenticated can view reservations via view" ON public.number_reservations;

CREATE POLICY "Admins can view all reservations"
  ON public.number_reservations FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 3. WARN: Restrict coupons - create lookup function instead of open SELECT
DROP POLICY IF EXISTS "Authenticated can view coupons" ON public.coupons;

CREATE OR REPLACE FUNCTION public.lookup_coupon(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon RECORD;
BEGIN
  SELECT id, code, discount_percent, bonus_percent, is_active, max_uses, current_uses, expires_at
  INTO v_coupon
  FROM coupons
  WHERE code = UPPER(TRIM(p_code)) AND is_active = true;

  IF v_coupon IS NULL THEN
    RETURN jsonb_build_object('error', 'not_found');
  END IF;

  IF v_coupon.max_uses IS NOT NULL AND v_coupon.current_uses >= v_coupon.max_uses THEN
    RETURN jsonb_build_object('error', 'max_uses_reached');
  END IF;

  IF v_coupon.expires_at IS NOT NULL AND v_coupon.expires_at < now() THEN
    RETURN jsonb_build_object('error', 'expired');
  END IF;

  RETURN jsonb_build_object(
    'id', v_coupon.id,
    'code', v_coupon.code,
    'discount_percent', v_coupon.discount_percent,
    'bonus_percent', v_coupon.bonus_percent
  );
END;
$$;
