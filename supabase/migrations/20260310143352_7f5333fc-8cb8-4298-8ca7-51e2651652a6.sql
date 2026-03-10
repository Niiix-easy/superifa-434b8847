CREATE POLICY "Admins can update orders" ON public.orders FOR UPDATE TO public USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can update own pending orders" ON public.orders FOR UPDATE TO public USING (auth.uid() = user_id AND status = 'pending');