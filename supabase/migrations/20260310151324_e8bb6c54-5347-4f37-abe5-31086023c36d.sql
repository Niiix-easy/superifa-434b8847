
-- Number reservations (grampos) table
CREATE TABLE public.number_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  numbers INTEGER[] NOT NULL DEFAULT '{}',
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID
);

ALTER TABLE public.number_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage number_reservations" ON public.number_reservations
  FOR ALL TO public USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view number_reservations" ON public.number_reservations
  FOR SELECT TO public USING (true);
