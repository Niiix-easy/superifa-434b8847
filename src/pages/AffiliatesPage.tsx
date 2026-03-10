import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";

export default function AffiliatesPage() {
  useSEO({ title: "Afiliados", description: "Programa de afiliados SuperIfa. Indique, venda e receba comissão no PIX." });
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"info" | "register" | "dashboard">("info");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [pixKey, setPixKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [affiliate, setAffiliate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const tiers = [
    { min: 1, max: 24, percent: 2, label: "1–24 vendas" },
    { min: 25, max: 49, percent: 5, label: "25–49 vendas" },
    { min: 50, max: 99, percent: 8, label: "50–99 vendas" },
    { min: 100, max: null, percent: 10, label: "100+ vendas" },
  ];

  // Load existing affiliate data
  useEffect(() => {
    async function load() {
      if (!user) { setLoading(false); return; }
      const { data } = await supabase
        .from("affiliates")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setAffiliate(data);
        setActiveTab("dashboard");
      }
      setLoading(false);
    }
    load();
  }, [user]);

  async function register() {
    if (!user || !affiliateCode.trim() || affiliateCode.length < 3 || !pixKey.trim()) return;
    setSaving(true);
    const code = affiliateCode.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const { data, error } = await supabase
      .from("affiliates")
      .insert({ user_id: user.id, code, pix_key: pixKey })
      .select()
      .single();
    setSaving(false);
    if (error) {
      toast({
        title: "Erro",
        description: error.message.includes("unique") ? "Este código já está em uso. Escolha outro." : error.message,
        variant: "destructive",
      });
      return;
    }
    setAffiliate(data);
    setActiveTab("dashboard");
    toast({ title: "🎉 Cadastro realizado!", description: `Seu código de afiliado é ${code}` });
  }

  function copyLink() {
    const code = affiliate?.code || "SEUCODIGO";
    navigator.clipboard.writeText(`https://superifa.lovable.app/campanhas?ref=${code}`).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  if (loading) return <div className="text-center py-16 text-muted-foreground">Carregando...</div>;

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
          ...(affiliate ? [{ id: "dashboard" as const, label: "📊 Meu painel" }] : []),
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
            {affiliate ? (
              <div className="bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))] px-4 py-3 rounded-xl text-sm">
                ✅ Você já é afiliado! Código: <strong>{affiliate.code}</strong>
                <Button size="sm" variant="secondary" className="mt-2 w-full" onClick={() => setActiveTab("dashboard")}>Ver meu painel</Button>
              </div>
            ) : (
              <div className="grid gap-3">
                <div>
                  <label className="text-xs text-muted-foreground font-medium">Seu código de afiliado</label>
                  <input value={affiliateCode} onChange={e => setAffiliateCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                    placeholder="ex: JOAO10" maxLength={20} disabled={!user}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary disabled:opacity-50" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium">Chave PIX para comissões</label>
                  <input value={pixKey} onChange={e => setPixKey(e.target.value)} placeholder="Sua chave PIX" disabled={!user}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary disabled:opacity-50" />
                </div>
                <Button onClick={register} disabled={!user || affiliateCode.length < 3 || !pixKey.trim() || saving}>
                  {saving ? "⟳ Salvando..." : "✅ Cadastrar como afiliado"}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "dashboard" && affiliate && (
        <AffDashboard affiliate={affiliate} copyLink={copyLink} copiedLink={copiedLink} />
      )}
    </div>
  );
}

function AffDashboard({ affiliate, copyLink, copiedLink }: { affiliate: any; copyLink: () => void; copiedLink: boolean }) {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [requesting, setRequesting] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [showPayoutForm, setShowPayoutForm] = useState(false);

  useEffect(() => {
    supabase
      .from("commission_payouts" as any)
      .select("*")
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setPayouts((data as any[]) || []));
  }, [affiliate.id]);

  async function requestPayout() {
    const amount = parseFloat(payoutAmount);
    if (!amount || amount <= 0 || amount > Number(affiliate.pending_payout)) {
      toast({ title: "Erro", description: "Valor inválido ou maior que o saldo disponível.", variant: "destructive" });
      return;
    }
    setRequesting(true);
    const { error } = await supabase.from("commission_payouts" as any).insert({
      affiliate_id: affiliate.id,
      amount,
      pix_key: affiliate.pix_key,
    } as any);
    setRequesting(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "✅ Saque solicitado!", description: `R$ ${amount.toFixed(2)} será enviado para ${affiliate.pix_key}` });
    setShowPayoutForm(false);
    setPayoutAmount("");
    // Refresh payouts
    const { data } = await supabase.from("commission_payouts" as any).select("*").eq("affiliate_id", affiliate.id).order("created_at", { ascending: false });
    setPayouts((data as any[]) || []);
  }

  return (
    <div className="grid gap-4 fade-in">
      <div className="bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))] px-4 py-3 rounded-xl text-sm">
        🎉 Código: <strong>{affiliate.code}</strong>
      </div>

      <div className="p-4 bg-secondary rounded-2xl border border-border">
        <div className="text-xs text-muted-foreground mb-1.5">🔗 Seu link de afiliado</div>
        <div className="flex gap-2.5 items-center">
          <div className="flex-1 font-mono text-xs p-2 bg-card rounded-lg border border-border break-all">
            https://superifa.lovable.app/campanhas?ref={affiliate.code}
          </div>
          <Button variant="secondary" size="sm" onClick={copyLink}>{copiedLink ? "✅ Copiado!" : "📋 Copiar"}</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Vendas totais", value: affiliate.total_sales, icon: "🛒", color: "text-primary" },
          { label: "Comissão total", value: formatCurrency(Number(affiliate.total_commission)), icon: "💰", color: "text-[hsl(var(--green))]" },
          { label: "Aguardando saque", value: formatCurrency(Number(affiliate.pending_payout)), icon: "⏳", color: "text-[hsl(var(--gold))]" },
          { label: "Cliques no link", value: affiliate.total_clicks, icon: "👆", color: "text-muted-foreground" },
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

      {/* Payout section */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-['Syne'] font-extrabold">💸 Saques</h3>
          {Number(affiliate.pending_payout) > 0 && !showPayoutForm && (
            <Button size="sm" onClick={() => setShowPayoutForm(true)}>Solicitar saque</Button>
          )}
        </div>

        {showPayoutForm && (
          <div className="bg-secondary rounded-xl p-4 mb-4 grid gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Valor do saque (máx: {formatCurrency(Number(affiliate.pending_payout))})</label>
              <input type="number" value={payoutAmount} onChange={e => setPayoutAmount(e.target.value)}
                placeholder="0.00" step="0.01" max={Number(affiliate.pending_payout)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div className="text-xs text-muted-foreground">PIX: <strong>{affiliate.pix_key}</strong></div>
            <div className="flex gap-2">
              <Button size="sm" onClick={requestPayout} disabled={requesting}>
                {requesting ? "⟳ Enviando..." : "✅ Confirmar saque"}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowPayoutForm(false)}>Cancelar</Button>
            </div>
          </div>
        )}

        {payouts.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full border-collapse">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Valor</th>
                  <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p: any) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-3.5 py-3 font-semibold">{formatCurrency(Number(p.amount))}</td>
                    <td className="px-3.5 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${p.status === "paid" ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : p.status === "pending" ? "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                        {p.status === "paid" ? "✅ Pago" : p.status === "pending" ? "⏳ Pendente" : "❌ Recusado"}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhum saque solicitado ainda.</p>
        )}
      </div>
    </div>
  );
}
