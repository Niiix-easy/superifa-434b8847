DROP POLICY IF EXISTS "Anyone can view share counts" ON public.campaign_shares;

CREATE POLICY "Users can view own shares"
ON public.campaign_shares
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_campaign_share_count(p_campaign_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM public.campaign_shares WHERE campaign_id = p_campaign_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) TO anon, authenticated;