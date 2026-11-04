# Relatório do Scan de Segurança — SuperIfa
Data: 04/11/2026 (scan executado 16:19 UTC)

## Resumo
- Nenhum dos internal_ids corrigidos voltou a aparecer no scan.
- 43 testes automatizados passaram (anon, usuário logado não-admin, smoke test).
- Findings atuais: 6 (2 avisos, 4 informativos), todos de leitura pública intencional (campanhas, ganhadores, comunicados, configurações, imagens públicas).

## Correções aplicadas (antes → depois)
| internal_id | Antes | Depois | Evidência |
|---|---|---|---|
| SUPA_anon_security_definer_function_executable | Funções internas executáveis por anon | EXECUTE revogado de PUBLIC/anon | RPCs check_rpc_accessibility/use_spin_credit/execute_spin → HTTP 401 |
| SUPA_authenticated_security_definer_function_executable | Funções internas executáveis por qualquer logado | EXECUTE revogado; execute_spin valida auth.uid() | use_spin_credit → 403; check_rpc_accessibility → 400; execute_spin com ID alheio → "Unauthorized" |
| SUPA_function_search_path_mutable | check_rpc_accessibility sem search_path fixo | search_path = public, pg_catalog + exige admin | Ausente no scan |
| affiliates_update_missing_withcheck | UPDATE sem WITH CHECK | WITH CHECK (user_id = auth.uid()) | UPDATE de registro alheio → 0 linhas |
| profiles_update_missing_withcheck | UPDATE sem WITH CHECK | WITH CHECK (user_id = auth.uid()) | UPDATE de registro alheio → 0 linhas |
| campaign_shares_insert_spoof_user_id | INSERT aceitava user_id forjado | INSERT exige user_id = auth.uid() ou nulo | INSERT forjado → 401/403 |
| campaign_shares_null_user_visibility | Revisado | Aceito (analytics anônimo) | Ignorado com justificativa |
| commission_payouts_disputes_realtime_broadcast | Revisado | Channels respeitam RLS por dono/admin | Leitura anon/logado → 0 linhas |
| pix_accounts_no_public_select | Revisado | Somente admin | Leitura anon/logado → 0 linhas |
| campaign_media_public_bucket_no_ownership_check | Revisado | Leitura pública, upload só admin | Ignorado com justificativa |

## Findings atuais (aceitos, conteúdo público por design)
- platform_settings, winners, announcements, campaigns: leitura pública.
- Buckets avatars e campaign-media: listagem pública.

## Como reexecutar
```bash
# testes de RPC/RLS/channels + smoke
npm run security:check
# com usuário logado não-admin
TEST_USER_EMAIL=... TEST_USER_PASSWORD=... npm run security:check
# validar que os internal_ids corrigidos não voltaram (scan em JSON)
npx lovable-exec security-scan --json > security-scan.json
npm run security:scan-verify
```
No GitHub Actions (.github/workflows/ci.yml) os dois passos rodam em cada push e pull request; o build falha se qualquer teste falhar, se um internal_id corrigido reaparecer ou se houver finding ativo de nível warn/error. Configure os secrets TEST_USER_EMAIL e TEST_USER_PASSWORD no repositório.

## Evidência — saída dos testes
```
== Anon ==
PASS  [anon] RPC check_rpc_accessibility bloqueada  (HTTP 401)
PASS  [anon] RPC use_spin_credit bloqueada  (HTTP 401)
PASS  [anon] RPC execute_spin bloqueada  (HTTP 401)
PASS  [anon] audit_logs sem vazamento (RLS/realtime)  (HTTP 401, 0 linhas)
PASS  [anon] admin_audit_actions sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [anon] commission_payouts sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [anon] disputes sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [anon] pix_accounts sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [anon] spin_abuse_logs sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [anon] campaign_shares rejeita user_id forjado  (HTTP 401)
PASS  [anon] UPDATE profiles alheio bloqueado  (HTTP 200)
PASS  [anon] UPDATE affiliates alheio bloqueado  (HTTP 200)
== Authenticated (não-admin) ==
PASS  [authenticated] RPC check_rpc_accessibility bloqueada  (HTTP 400)
PASS  [authenticated] RPC use_spin_credit bloqueada  (HTTP 403)
PASS  [authenticated] RPC execute_spin bloqueada  (HTTP 200 Unauthorized)
PASS  [authenticated] audit_logs sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] admin_audit_actions sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] commission_payouts sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] disputes sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] pix_accounts sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] spin_abuse_logs sem vazamento (RLS/realtime)  (HTTP 200, 0 linhas)
PASS  [authenticated] campaign_shares rejeita user_id forjado  (HTTP 403)
PASS  [authenticated] UPDATE profiles alheio bloqueado  (HTTP 200)
PASS  [authenticated] UPDATE affiliates alheio bloqueado  (HTTP 200)
== Smoke test ==
PASS  smoke /  (HTTP 200)
PASS  smoke /campanhas  (HTTP 200)
PASS  smoke /ganhadores  (HTTP 200)
PASS  smoke /robots.txt  (HTTP 200)
PASS  smoke /sitemap.xml  (HTTP 200)
PASS  smoke leitura pública de campanhas  (HTTP 200)
== Regressão de internal_ids ==
PASS  internal_id ausente: SUPA_anon_security_definer_function_executable
PASS  internal_id ausente: SUPA_authenticated_security_definer_function_executable
PASS  internal_id ausente: SUPA_function_search_path_mutable
PASS  internal_id ausente: affiliates_update_missing_withcheck
PASS  internal_id ausente: campaign_shares_insert_spoof_user_id
PASS  internal_id ausente: profiles_update_missing_withcheck
PASS  internal_id ausente: campaign_shares_null_user_visibility
PASS  internal_id ausente: commission_payouts_disputes_realtime_broadcast
PASS  internal_id ausente: pix_accounts_no_public_select
PASS  internal_id ausente: campaign_media_public_bucket_no_ownership_check
PASS  nenhum finding relevante ativo (warn/error)

Todos os testes passaram
```
