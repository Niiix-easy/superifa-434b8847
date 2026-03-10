
-- Fix: Add WITH CHECK that allows status change
DROP POLICY IF EXISTS "Users can update own pending orders" ON public.orders;
CREATE POLICY "Users can update own pending orders" ON public.orders 
  FOR UPDATE TO public 
  USING ((auth.uid() = user_id) AND (status = 'pending'::text))
  WITH CHECK (auth.uid() = user_id);
