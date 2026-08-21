CREATE OR REPLACE FUNCTION public.check_rpc_accessibility()
 RETURNS TABLE(rpc_name text, is_accessible boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pg_catalog
AS $function$
BEGIN
    IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'not authorized';
    END IF;

    RETURN QUERY
    SELECT 
        p.proname::text,
        has_function_privilege('public', p.oid, 'execute') OR has_function_privilege('anon', p.oid, 'execute')
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
      AND p.proname IN ('audit_logs_trigger_func');
END;
$function$;

REVOKE ALL ON FUNCTION public.check_rpc_accessibility() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_rpc_accessibility() TO authenticated, service_role;
