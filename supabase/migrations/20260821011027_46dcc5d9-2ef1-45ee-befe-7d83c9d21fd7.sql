
-- Tabela para auditoria de ações administrativas
CREATE TABLE IF NOT EXISTS public.admin_audit_actions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id uuid REFERENCES auth.users(id) NOT NULL,
    action_type text NOT NULL,
    details jsonb,
    ip_address text,
    created_at timestamptz DEFAULT now()
);

GRANT SELECT, INSERT ON public.admin_audit_actions TO authenticated;
GRANT ALL ON public.admin_audit_actions TO service_role;

ALTER TABLE public.admin_audit_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin audit actions"
ON public.admin_audit_actions FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert audit actions"
ON public.admin_audit_actions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = admin_id AND public.has_role(auth.uid(), 'admin'));

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_admin_audit_actions_admin_id ON public.admin_audit_actions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_actions_created_at ON public.admin_audit_actions(created_at DESC);

-- Rate limiting simples via trigger (exemplo conceitual, Supabase costuma ter rate limiting no API Gateway)
-- Mas podemos adicionar um check de tempo no backend para inserções sensíveis se necessário.
