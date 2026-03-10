
CREATE TABLE public.commission_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  pix_key text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

ALTER TABLE public.commission_payouts ENABLE ROW LEVEL SECURITY;

-- Affiliates can view their own payouts
CREATE POLICY "Users can view own payouts" ON public.commission_payouts
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.affiliates WHERE affiliates.id = commission_payouts.affiliate_id AND affiliates.user_id = auth.uid()));

-- Affiliates can request payouts
CREATE POLICY "Users can request own payouts" ON public.commission_payouts
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.affiliates WHERE affiliates.id = commission_payouts.affiliate_id AND affiliates.user_id = auth.uid()));

-- Admins can manage all payouts
CREATE POLICY "Admins can manage all payouts" ON public.commission_payouts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
