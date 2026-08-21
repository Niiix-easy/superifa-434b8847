REVOKE EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.increment_affiliate_clicks(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.process_audit_log() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_affiliate_financials() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_order_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.use_spin_credit(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_affiliate_clicks(text) TO anon, authenticated;