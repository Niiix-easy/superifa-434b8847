-- Otimização de audit_logs e reforço de segurança

-- 1. Índices para acelerar filtros no audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_changed_by ON public.audit_logs(changed_by);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_action ON public.audit_logs(table_name, action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- 2. Garantir que funções SECURITY DEFINER internas tenham acesso restrito
-- Revogando acesso de anon e authenticated para triggers internos
DO $$ 
DECLARE 
    func_name text;
BEGIN
    FOR func_name IN 
        SELECT routine_name 
        FROM information_schema.routines 
        WHERE routine_schema = 'public' 
          AND routine_name IN ('audit_logs_trigger_func')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION public.%I() FROM PUBLIC', func_name);
        EXECUTE format('REVOKE ALL ON FUNCTION public.%I() FROM anon', func_name);
        EXECUTE format('REVOKE ALL ON FUNCTION public.%I() FROM authenticated', func_name);
    END LOOP;
END $$;

-- 3. Grants explícitos para audit_logs
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;

-- 4. RPC para validação de acesso em massa no CI
CREATE OR REPLACE FUNCTION public.check_rpc_accessibility()
RETURNS TABLE(rpc_name text, is_accessible boolean) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.proname::text,
        has_function_privilege('public', p.oid, 'execute') OR has_function_privilege('anon', p.oid, 'execute')
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
      AND p.proname IN ('audit_logs_trigger_func');
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_rpc_accessibility() TO service_role;
