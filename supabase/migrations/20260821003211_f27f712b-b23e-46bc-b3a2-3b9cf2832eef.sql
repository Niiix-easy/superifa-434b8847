-- 1. affiliates: WITH CHECK + protect financial columns
DROP POLICY IF EXISTS "Users can update own affiliate" ON public.affiliates;
CREATE POLICY "Users can update own affiliate"
ON public.affiliates FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.protect_affiliate_financials()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.user_id := OLD.user_id;
  NEW.code := OLD.code;
  NEW.total_sales := OLD.total_sales;
  NEW.total_commission := OLD.total_commission;
  NEW.pending_payout := OLD.pending_payout;
  NEW.total_clicks := OLD.total_clicks;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_affiliate_financials ON public.affiliates;
CREATE TRIGGER trg_protect_affiliate_financials
BEFORE UPDATE ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.protect_affiliate_financials();

-- 2. profiles: WITH CHECK
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 3. campaign_shares: no user_id spoofing
DROP POLICY IF EXISTS "Anon users can insert shares" ON public.campaign_shares;
DROP POLICY IF EXISTS "Authenticated users can insert shares" ON public.campaign_shares;
CREATE POLICY "Anon users can insert shares"
ON public.campaign_shares FOR INSERT TO anon
WITH CHECK (user_id IS NULL);
CREATE POLICY "Authenticated users can insert shares"
ON public.campaign_shares FOR INSERT TO authenticated
WITH CHECK (user_id IS NULL OR user_id = auth.uid());

-- 4. Lock down SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.use_spin_credit(uuid) FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.validate_order_insert() FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.protect_affiliate_financials() FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, public;
REVOKE ALL ON FUNCTION public.execute_spin(uuid) FROM anon, public;
REVOKE ALL ON FUNCTION public.lookup_coupon(text) FROM anon, public;

GRANT EXECUTE ON FUNCTION public.execute_spin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_coupon(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_affiliate_clicks(text) TO anon, authenticated;
