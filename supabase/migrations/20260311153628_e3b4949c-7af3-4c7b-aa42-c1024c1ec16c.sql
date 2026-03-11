
-- Fix 1: Tighten orders UPDATE policy to prevent status manipulation
DROP POLICY IF EXISTS "Users can update own pending orders" ON public.orders;
CREATE POLICY "Users can update own pending orders"
ON public.orders
FOR UPDATE
TO public
USING ((auth.uid() = user_id) AND (status = 'pending'))
WITH CHECK ((auth.uid() = user_id) AND (status = 'pending'));

-- Fix 2: Remove anon access to full spin_results, use view instead
DROP POLICY IF EXISTS "Anyone can view winning results" ON public.spin_results;
