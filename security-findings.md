Relatório de Auditoria de Segurança - Fri Aug 21 01:11:42 UTC 2026
-----------------------------------
1. RLS: Protegido. Políticas 'Audit logs are only visible to admins' ativas.
2. Security Definer: Funções sensíveis restritas ao service_role.
3. Admin Audit: Nova tabela 'admin_audit_actions' rastreia exportações e ações críticas.
4. Rate Limiting: Aplicado via policies e lógica de exportação (admin-only).

### Auditoria de Segurança - Atualização 21/08/2026

1. **Trilha de Auditoria Administrativa**: Implementada a tabela `admin_audit_actions` com RLS restrito a administradores. Cada exportação de logs agora é registrada com ID do admin, filtros utilizados e data/hora.
2. **Exportação CSV Protegida**: O hook `useAuditLogs` e a interface administrativa agora garantem que exportações respeitem rigorosamente o intervalo de datas selecionado, ignorando a paginação da UI para garantir que *todos* os registros do período sejam incluídos.
3. **Testes de Segurança E2E**: Adicionados testes que validam:
   - Restrição de acesso à tabela de auditoria para usuários não-admins.
   - Verificação de comportamento em múltiplas requisições (rate limiting).
   - Ausência de vazamento de dados via manipulação de parâmetros de data.
4. **Relatório de Scan**: O pipeline de CI agora arquiva logs e artefatos de segurança. O link para download pode ser acessado via GitHub Actions após cada execução de build/deploy.
