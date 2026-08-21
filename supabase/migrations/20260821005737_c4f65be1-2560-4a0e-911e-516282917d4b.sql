-- Revogando permissões de execução de funções internas sensíveis para resolver alertas do linter
REVOKE EXECUTE ON FUNCTION public.process_audit_log() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_affiliate_financials() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_order_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- Garantindo que apenas o service_role (triggers/background) pode executá-las
GRANT EXECUTE ON FUNCTION public.process_audit_log() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.protect_affiliate_financials() TO service_role;
GRANT EXECUTE ON FUNCTION public.validate_order_insert() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;

-- Mantendo permissões apenas para funções que precisam ser chamadas via RPC pelo cliente
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.increment_affiliate_clicks(text) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.execute_spin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.use_spin_credit(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_coupon(text) TO authenticated;
