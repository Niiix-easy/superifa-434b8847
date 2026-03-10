import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function AffiliatesPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"info" | "register" | "dashboard">("info");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [pixKey, setPixKey] = useState("");
  const [registered, setRegistered] = useState(false);
  const [myCode, setMyCode] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const tiers = [
    { min: 1, max: 24, percent: 2, label: "1–24 vendas" },
    { min: 25, max: 49, percent: 5, label: "25–49 vendas" },
    { min: 50, max: 99, percent: 8, label: "50–99 vendas" },
    { min: 100, max: null, percent: 10, label: "100+ vendas" },
  ];

  const mockStats = { totalSales: 37, totalComission: 148.50, pendingPayout: 48.50, clicks: 214 };

  function register() {
    if (!affiliateCode.trim() || affiliateCode.length < 3 || !pixKey.trim()) return;
    setMyCode(affiliateCode.toUpperCase().replace(/[^A-Z0-9]/g, ""));
    setRegistered(true);
    setActiveTab("dashboard");
  }

  function copyLink() {
    navigator.clipboard.writeText(`https://superifa.lovable.app/campanhas?ref=${myCode || "SEUCODIGO"}`).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="font-['Syne'] font-extrabold text-xl">🤝 Programa de Afiliados</h1>
        <p className="text-sm text-muted-foreground mt-1">Indique, venda e receba comissão direto no PIX</p>
      </div>

      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-6">
        {[
          { id: "info" as const, label: "ℹ️ Como funciona" },
          { id: "register" as const, label: "📝 Cadastro" },
          ...((registered || myCode) ? [{ id: "dashboard" as const, label: "📊 Meu painel" }] : []),
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${activeTab === t.id ? "bg-secondary text-foreground border border-border" : "text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "info" && (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: "🔗", title: "1. Pegue seu link", desc: "Cadastre-se e receba um código único de afiliado" },
              { icon: "📣", title: "2. Divulgue", desc: "Compartilhe nas redes sociais e grupos" },
              { icon: "💰", title: "3. Ganhe comissão", desc: "A cada venda, você recebe sua comissão" },
              { icon: "💚", title: "4. Receba no PIX", desc: "Solicite saque direto para sua chave PIX" },
            ].map((s, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-5 text-center">
                <div className="text-4xl mb-2.5">{s.icon}</div>
                <div className="font-['Syne'] font-bold text-sm mb-1.5">{s.title}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-['Syne'] font-extrabold mb-4">💰 Tabela de comissões</h3>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Faixa</th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">% Comissão</th>
                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Exemplo</th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((t, i) => (
                    <tr key={i} className="border-t border-border hover:bg-secondary/50">
                      <td className="px-3.5 py-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/15 text-primary border border-primary/25">{t.label}</span>
                      </td>
                      <td className="px-3.5 py-3 text-primary font-extrabold text-base">{t.percent}%</td>
                      <td className="px-3.5 py-3 text-[hsl(var(--green))]">{formatCurrency(t.percent)}/venda</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Button size="lg" onClick={() => setActiveTab("register")}>Quero ser afiliado →</Button>
        </div>
      )}

      {activeTab === "register" && (
        <div className="max-w-md">
          <div className="bg-card border border-border rounded-2xl p-5 fade-in">
            <h3 className="font-['Syne'] font-extrabold text-lg mb-1.5">📝 Cadastro de Afiliado</h3>
            <p className="text-muted-foreground text-sm mb-5">Escolha seu código único. Letras e números, sem espaços.</p>
            {!user && (
              <div className="bg-primary/10 border border-primary/20 text-primary px-4 py-3 rounded-xl text-sm mb-4">
                Para se cadastrar, <Link to="/login" className="font-bold underline">faça login</Link> ou <Link to="/register" className="font-bold underline">crie uma conta</Link>.
              </div>
            )}
            <div className="grid gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium">Seu código de afiliado</label>
                <input value={affiliateCode} onChange={e => setAffiliateCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                  placeholder="ex: JOAO10" maxLength={20}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium">Chave PIX para comissões</label>
                <input value={pixKey} onChange={e => setPixKey(e.target.value)} placeholder="Sua chave PIX"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
              </div>
              <Button onClick={register} disabled={affiliateCode.length < 3 || !pixKey.trim()}>✅ Cadastrar como afiliado</Button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "dashboard" && myCode && (
        <div className="grid gap-4 fade-in">
          <div className="bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))] px-4 py-3 rounded-xl text-sm">
            🎉 Código: <strong>{myCode}</strong>
          </div>

          <div className="p-4 bg-secondary rounded-2xl border border-border">
            <div className="text-xs text-muted-foreground mb-1.5">🔗 Seu link de afiliado</div>
            <div className="flex gap-2.5 items-center">
              <div className="flex-1 font-mono text-xs p-2 bg-card rounded-lg border border-border break-all">
                https://superifa.lovable.app/campanhas?ref={myCode}
              </div>
              <Button variant="secondary" size="sm" onClick={copyLink}>{copiedLink ? "✅ Copiado!" : "📋 Copiar"}</Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Vendas totais", value: mockStats.totalSales, icon: "🛒", color: "text-primary" },
              { label: "Comissão total", value: formatCurrency(mockStats.totalComission), icon: "💰", color: "text-[hsl(var(--green))]" },
              { label: "Aguardando saque", value: formatCurrency(mockStats.pendingPayout), icon: "⏳", color: "text-[hsl(var(--gold))]" },
              { label: "Cliques no link", value: mockStats.clicks, icon: "👆", color: "text-muted-foreground" },
            ].map((s, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-baseline gap-2">
                  <span className={`font-['Syne'] font-extrabold text-2xl ${s.color}`}>{s.value}</span>
                  <span className="text-base">{s.icon}</span>
                </div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
