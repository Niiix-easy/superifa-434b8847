#!/usr/bin/env node
// Verificação de segurança automatizada (sem dependências).
// Uso:
//   node scripts/security-check.mjs                 -> testes de RPC/RLS/channels + smoke test
//   node scripts/security-check.mjs --scan scan.json -> também valida que internal_ids corrigidos não voltaram
// Variáveis opcionais: SUPABASE_URL, SUPABASE_ANON_KEY, BASE_URL, TEST_USER_EMAIL, TEST_USER_PASSWORD
import { readFileSync, existsSync } from "node:fs";

const env = {};
if (existsSync(".env")) {
  for (const l of readFileSync(".env", "utf8").split("\n")) {
    const m = l.match(/^(\w+)="?([^"]*)"?$/);
    if (m) env[m[1]] = m[2];
  }
}
const URL_ = process.env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
const BASE_URL = process.env.BASE_URL || "https://superifa.lovable.app";
const ZERO = "00000000-0000-0000-0000-000000000000";

export const FIXED_INTERNAL_IDS = [
  "SUPA_anon_security_definer_function_executable",
  "SUPA_authenticated_security_definer_function_executable",
  "SUPA_function_search_path_mutable",
  "affiliates_update_missing_withcheck",
  "campaign_shares_insert_spoof_user_id",
  "profiles_update_missing_withcheck",
  "campaign_shares_null_user_visibility",
  "commission_payouts_disputes_realtime_broadcast",
  "pix_accounts_no_public_select",
  "campaign_media_public_bucket_no_ownership_check",
  "lov_db_rls_tautology_permissive_v1_198260538674eabd",
  "lov_db_rls_tautology_permissive_v1_1f82bd3b732d5667",
  "lov_db_rls_tautology_permissive_v1_8f5b1ff9fcddd553",
  "lov_db_rls_tautology_permissive_v1_f4698aa9d96ac457",
];

const PUBLIC_SETTING_KEYS = [
  "maintenance_mode",
  "welcome_message",
  "min_purchase_quantity",
  "max_tickets_per_user",
  "operating_hours_start",
  "operating_hours_end",
  "roulette_winners_visible",
];

let failures = 0;
const ok = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`);
  if (!pass) failures++;
};

async function api(path, { token = KEY, method = "GET", body } = {}) {
  const r = await fetch(`${URL_}${path}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await r.json(); } catch {}
  return { status: r.status, data };
}
const rows = (r) => (Array.isArray(r.data) ? r.data.length : 0);

async function suite(label, token) {
  // RPCs internas devem estar bloqueadas
  for (const [fn, args] of [
    ["check_rpc_accessibility", {}],
    ["use_spin_credit", { p_user_id: ZERO }],
    ["execute_spin", { p_user_id: ZERO }],
  ]) {
    const r = await api(`/rest/v1/rpc/${fn}`, { token, method: "POST", body: args });
    // execute_spin é pública para usuários logados, mas recusa user_id alheio com {error:"Unauthorized"}
    const refused = r.status >= 400 || r.data?.error === "Unauthorized";
    ok(`[${label}] RPC ${fn} bloqueada`, refused, `HTTP ${r.status}${r.data?.error ? " " + r.data.error : ""}`);
  }
  // Tabelas sensíveis (base dos channels realtime) não devem vazar linhas
  for (const t of ["audit_logs", "admin_audit_actions", "commission_payouts", "disputes", "pix_accounts", "spin_abuse_logs"]) {
    const r = await api(`/rest/v1/${t}?select=id&limit=5`, { token });
    ok(`[${label}] ${t} sem vazamento (RLS/realtime)`, r.status >= 400 || rows(r) === 0, `HTTP ${r.status}, ${rows(r)} linhas`);
  }
  // Spoofing de user_id em campaign_shares
  const s = await api(`/rest/v1/campaign_shares`, { token, method: "POST", body: { campaign_id: ZERO, platform: "x", user_id: ZERO } });
  ok(`[${label}] campaign_shares rejeita user_id forjado`, s.status >= 400, `HTTP ${s.status}`);
  // UPDATE sem permissão em profiles/affiliates
  for (const t of ["profiles", "affiliates"]) {
    const r = await api(`/rest/v1/${t}?id=eq.${ZERO}`, { token, method: "PATCH", body: { user_id: ZERO } });
    ok(`[${label}] UPDATE ${t} alheio bloqueado`, r.status >= 400 || rows(r) === 0, `HTTP ${r.status}`);
  }
  // Conteúdo público deve ter visibilidade explícita, sem expor rascunhos ou configurações internas
  const campaigns = await api(`/rest/v1/campaigns?select=id,status`, { token });
  ok(
    `[${label}] rascunhos de campanhas não públicos`,
    campaigns.status === 200 && Array.isArray(campaigns.data) && campaigns.data.every((r) => ["active", "closed"].includes(r.status)),
    `HTTP ${campaigns.status}, ${rows(campaigns)} linhas`,
  );
  for (const t of ["announcements", "winners"]) {
    const r = await api(`/rest/v1/${t}?select=id,is_published`, { token });
    ok(
      `[${label}] ${t} oculta itens despublicados`,
      r.status === 200 && Array.isArray(r.data) && r.data.every((row) => row.is_published === true),
      `HTTP ${r.status}, ${rows(r)} linhas`,
    );
  }
  const settings = await api(`/rest/v1/platform_settings?select=key`, { token });
  ok(
    `[${label}] somente configurações públicas expostas`,
    settings.status === 200 && rows(settings) > 0 && settings.data.every((r) => PUBLIC_SETTING_KEYS.includes(r.key)),
    `HTTP ${settings.status}, ${rows(settings)} linhas`,
  );
}

async function main() {
  if (!URL_ || !KEY) { console.error("SUPABASE_URL/ANON_KEY ausentes"); process.exit(2); }
  console.log("== Anon ==");
  await suite("anon", KEY);

  if (process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD) {
    console.log("== Authenticated (não-admin) ==");
    const r = await api(`/auth/v1/token?grant_type=password`, { method: "POST", body: { email: process.env.TEST_USER_EMAIL, password: process.env.TEST_USER_PASSWORD } });
    if (r.data?.access_token) await suite("authenticated", r.data.access_token);
    else ok("login usuário de teste", false, `HTTP ${r.status}`);
  } else console.log("(pulando authenticated: defina TEST_USER_EMAIL/TEST_USER_PASSWORD)");

  console.log("== Smoke test ==");
  for (const p of ["/", "/campanhas", "/ganhadores", "/robots.txt", "/sitemap.xml"]) {
    const r = await fetch(BASE_URL + p).catch(() => ({ status: 0 }));
    ok(`smoke ${p}`, r.status === 200, `HTTP ${r.status}`);
  }
  const pub = await api(`/rest/v1/campaigns?select=id&limit=1`);
  ok("smoke leitura pública de campanhas", pub.status === 200, `HTTP ${pub.status}`);

  const i = process.argv.indexOf("--scan");
  if (i > -1) {
    console.log("== Regressão de internal_ids ==");
    const scan = JSON.parse(readFileSync(process.argv[i + 1], "utf8"));
    const found = (scan.findings || []).filter((f) => f.management !== "ignored_by_user").map((f) => f.internal_id);
    for (const id of FIXED_INTERNAL_IDS) ok(`internal_id ausente: ${id}`, !found.includes(id));
    const relevant = (scan.findings || []).filter((f) => ["warn", "error"].includes(f.level) && f.management === "active");
    ok("nenhum finding relevante ativo (warn/error)", relevant.length === 0, relevant.map((f) => f.internal_id).join(", "));
  }

  console.log(failures ? `\n${failures} falha(s)` : "\nTodos os testes passaram");
  process.exit(failures ? 1 : 0);
}
main();
