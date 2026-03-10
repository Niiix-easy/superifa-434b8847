
-- Drop all restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Users can view own affiliate" ON public.affiliates;
DROP POLICY IF EXISTS "Users can insert own affiliate" ON public.affiliates;
DROP POLICY IF EXISTS "Users can update own affiliate" ON public.affiliates;
DROP POLICY IF EXISTS "Public can check affiliate codes" ON public.affiliates;
DROP POLICY IF EXISTS "Admins can manage all affiliates" ON public.affiliates;

-- Recreate as PERMISSIVE (default)
CREATE POLICY "Users can view own affiliate" ON public.affiliates
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate" ON public.affiliates
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate" ON public.affiliates
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Public can check affiliate codes" ON public.affiliates
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Admins can manage all affiliates" ON public.affiliates
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
