
-- Drop all RESTRICTIVE policies on orders and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can update own pending orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;

-- Recreate as PERMISSIVE
CREATE POLICY "Admins can view all orders" ON public.orders FOR SELECT TO public USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT TO public USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own orders" ON public.orders FOR INSERT TO public WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own pending orders" ON public.orders FOR UPDATE TO public USING ((auth.uid() = user_id) AND (status = 'pending'::text));
CREATE POLICY "Admins can update orders" ON public.orders FOR UPDATE TO public USING (has_role(auth.uid(), 'admin'::app_role));
