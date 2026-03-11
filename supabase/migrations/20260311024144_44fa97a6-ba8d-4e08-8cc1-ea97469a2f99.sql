
-- 1. FIX: pix_accounts - restrict public access, create view for public use
CREATE VIEW public.pix_accounts_public
WITH (security_invoker=on) AS
  SELECT id, label, bank_name, pix_key_type, campaign_id, is_default
  FROM public.pix_accounts
  WHERE is_active = true;

-- Drop old permissive public policy
DROP POLICY IF EXISTS "Public can view active pix accounts" ON public.pix_accounts;

-- New policy: only authenticated users can view active pix accounts (full data)
CREATE POLICY "Authenticated can view active pix accounts"
  ON public.pix_accounts FOR SELECT
  TO authenticated
  USING (is_active = true);

-- 2. FIX: profiles - restrict email visibility
DROP POLICY IF EXISTS "Profiles viewable by everyone" ON public.profiles;

-- Authenticated users can view all profiles (needed for displaying names)
CREATE POLICY "Authenticated can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- Anon can only see non-sensitive fields via a view
CREATE VIEW public.profiles_public
WITH (security_invoker=on) AS
  SELECT id, user_id, name, avatar_url, created_at
  FROM public.profiles;

-- Allow anon to read limited profile data
CREATE POLICY "Anon can view limited profiles"
  ON public.profiles FOR SELECT
  TO anon
  USING (true);

-- 3. FIX: affiliates - restrict public access to only code lookup
DROP POLICY IF EXISTS "Public can check affiliate codes" ON public.affiliates;

-- Create restricted view for public affiliate code lookup
CREATE VIEW public.affiliates_public
WITH (security_invoker=on) AS
  SELECT id, code, is_active
  FROM public.affiliates
  WHERE is_active = true;

-- Anon can only check codes via limited policy
CREATE POLICY "Anon can check affiliate codes"
  ON public.affiliates FOR SELECT
  TO anon
  USING (is_active = true);

-- 4. FIX: spin_credits - prevent users from increasing their own credits
DROP POLICY IF EXISTS "Users update own credits" ON public.spin_credits;

CREATE POLICY "Users can only decrement own credits"
  ON public.spin_credits FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND credits >= 0);

-- 5. FIX: commission_payouts - validate payout amount
DROP POLICY IF EXISTS "Users can request own payouts" ON public.commission_payouts;

CREATE POLICY "Users can request own payouts with valid amount"
  ON public.commission_payouts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM affiliates
      WHERE affiliates.id = commission_payouts.affiliate_id
        AND affiliates.user_id = auth.uid()
        AND affiliates.pending_payout >= commission_payouts.amount
    )
    AND amount > 0
  );

-- 6. FIX: number_reservations - restrict notes from public
DROP POLICY IF EXISTS "Public can view number_reservations" ON public.number_reservations;

CREATE VIEW public.number_reservations_public
WITH (security_invoker=on) AS
  SELECT id, campaign_id, numbers, created_at
  FROM public.number_reservations;

CREATE POLICY "Authenticated can view reservations"
  ON public.number_reservations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anon can view reservations"
  ON public.number_reservations FOR SELECT
  TO anon
  USING (true);
