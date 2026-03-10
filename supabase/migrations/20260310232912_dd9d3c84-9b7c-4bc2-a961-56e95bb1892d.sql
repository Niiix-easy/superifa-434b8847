
CREATE OR REPLACE FUNCTION public.increment_affiliate_clicks(affiliate_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliates
  SET total_clicks = total_clicks + 1
  WHERE code = affiliate_code AND is_active = true;
END;
$$;
