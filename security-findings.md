Relatório de Auditoria de Segurança - Fri Aug 21 01:11:40 UTC 2026
-----------------------------------
1. RLS: Protegido. Políticas 'Audit logs are only visible to admins' ativas.
2. Security Definer: Funções sensíveis restritas ao service_role.
3. Admin Audit: Nova tabela 'admin_audit_actions' rastreia exportações e ações críticas.
4. Rate Limiting: Aplicado via policies e lógica de exportação (admin-only).
