-- Funções internas que não são chamadas pelo cliente: sem acesso anon/authenticated
REVOKE EXECUTE ON FUNCTION public.use_spin_credit(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.lookup_coupon(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.use_spin_credit(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.lookup_coupon(text) TO service_role;

-- execute_spin já valida auth.uid() internamente e é RPC intencional para usuários logados
REVOKE EXECUTE ON FUNCTION public.execute_spin(uuid) FROM PUBLIC, anon;

-- has_role é necessária para avaliação das políticas RLS pelos usuários logados
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;

-- RPCs públicas intencionais (apenas dados agregados / contador de cliques)
REVOKE EXECUTE ON FUNCTION public.get_campaign_share_count(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.increment_affiliate_clicks(text) FROM PUBLIC;
