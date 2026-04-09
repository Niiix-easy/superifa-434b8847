
CREATE TABLE public.campaign_shares (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  platform text NOT NULL,
  user_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_shares ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_campaign_shares_campaign ON public.campaign_shares(campaign_id);

CREATE POLICY "Anyone can view share counts"
  ON public.campaign_shares FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert shares"
  ON public.campaign_shares FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anon users can insert shares"
  ON public.campaign_shares FOR INSERT TO anon
  WITH CHECK (true);
