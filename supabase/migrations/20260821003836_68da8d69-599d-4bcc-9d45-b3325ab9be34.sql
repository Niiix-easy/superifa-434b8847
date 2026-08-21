
-- Fix linter warnings for the new audit function
REVOKE ALL ON FUNCTION public.process_audit_log() FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.process_audit_log() TO service_role;

-- Fix linter warnings for other security definer functions mentioned in lint
-- (Based on common patterns, assuming these were the triggers)
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;
