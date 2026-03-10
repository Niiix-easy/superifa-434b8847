import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCampaignBySlug, usePixAccounts, useCoupons } from "@/hooks/useSupabaseQuery";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency, uid,
  MOCK_QUICK_PACKS, MOCK_WHEEL_PACKAGES, MOCK_PRIZES,
} from "@/lib/mockData";

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: campaign, isLoading } = useCampaignBySlug(slug || "");
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"checkout" | "wheel">("checkout");

  if (isLoading) return <div className="text-center py-16 text-muted-foreground">Carregando...</div>;

  if (!campaign) {
    return (
      <div className="text-center py-16">
        <h2 className="font-['Syne'] font-extrabold text-xl mb-4">Campanha não encontrada</h2>
        <Link to="/campanhas"><Button><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button></Link>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <Link to="/campanhas" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar às campanhas
      </Link>

      {/* Campaign header */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <div className="flex flex-wrap gap-3 items-start justify-between mb-3">
          <div>
            <h1 className="font-['Syne'] font-extrabold text-xl md:text-2xl">{campaign.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{campaign.description}</p>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
            ● Ativa
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-secondary rounded-xl p-3">
            <div className="text-xs text-muted-foreground">Preço/número</div>
            <div className="font-['Syne'] font-extrabold text-primary">{formatCurrency(campaign.price_per_ticket)}</div>
          </div>
          <div className="bg-secondary rounded-xl p-3">
            <div className="text-xs text-muted-foreground">Meta</div>
            <div className="font-['Syne'] font-extrabold">{campaign.meta_numeros.toLocaleString("pt-BR")}</div>
          </div>
          <div className="bg-secondary rounded-xl p-3">
            <div className="text-xs text-muted-foreground">Fechamento</div>
            <div className="font-['Syne'] font-bold text-sm">{campaign.close_mode}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-6">
        {[
          { id: "checkout" as const, label: "🛒 Checkout" },
          { id: "wheel" as const, label: "🎡 Roleta da Sorte" },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${activeTab === t.id ? "bg-secondary text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "checkout" && <CheckoutSection campaign={campaign} user={user} />}
      {activeTab === "wheel" && <WheelSection />}
    </div>
  );
}

// ─── CHECKOUT ─────────────────────────────────────────────────────────────
function CheckoutSection({ campaign, user }: { campaign: any; user: any }) {
  const { data: pixAccounts } = usePixAccounts();
  const { data: coupons } = useCoupons();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();
  const activePixAccounts = pixAccounts || [];
  
  const [mode, setMode] = useState<"custom" | "quick" | "wheel">("custom");
  const [quantity, setQuantity] = useState(100);
  const [selectedQuick, setSelectedQuick] = useState(MOCK_QUICK_PACKS[0].quantity);
  const [selectedWheelPkg, setSelectedWheelPkg] = useState(MOCK_WHEEL_PACKAGES[0].id);
  const [coupon, setCoupon] = useState("");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [pixAccountId, setPixAccountId] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [orderStatus, setOrderStatus] = useState<string>("pending");
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (activePixAccounts.length > 0 && !pixAccountId) {
      const def = activePixAccounts.find(a => a.is_default);
      setPixAccountId(def?.id || activePixAccounts[0].id);
    }
  }, [activePixAccounts, pixAccountId]);

  const selectedPix = activePixAccounts.find(a => a.id === pixAccountId) || activePixAccounts[0];
  const currentQty = mode === "quick" ? selectedQuick : mode === "wheel"
    ? (MOCK_WHEEL_PACKAGES.find(p => p.id === selectedWheelPkg)?.quantity || 0) : Number(quantity);
  const total = mode === "wheel"
    ? MOCK_WHEEL_PACKAGES.find(p => p.id === selectedWheelPkg)?.price || 0
    : currentQty * campaign.price_per_ticket;

  // Find matching coupon from database
  const matchedCoupon = (coupons || []).find((c: any) => 
    c.code.toLowerCase() === coupon.toLowerCase() && c.is_active && 
    (!c.max_uses || c.current_uses < c.max_uses) &&
    (!c.expires_at || new Date(c.expires_at) > new Date())
  );
  const discount = matchedCoupon ? total * (Number(matchedCoupon.discount_percent) / 100) : 0;
  const bonusTickets = matchedCoupon ? Math.floor(currentQty * (Number(matchedCoupon.bonus_percent) / 100)) : 0;
  const finalTotal = total - discount;

  async function createOrder() {
    if (!user) {
      setMsg({ type: "error", text: "Faça login para comprar números." });
      return;
    }
    setLoading(true);
    setMsg({ type: "", text: "" });

    const reservedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    
    const { data, error } = await supabase.from("orders").insert({
      user_id: user.id,
      campaign_id: campaign.id,
      quantity_paid: currentQty,
      bonus_tickets_total: bonusTickets,
      subtotal: total,
      discount_total: discount,
      total: finalTotal,
      status: "pending",
      purchase_type: mode === "wheel" ? "WHEEL_PACKAGE" : "CUSTOM_QTY",
      coupon_code: coupon || null,
      affiliate_code: affiliateCode || null,
      affiliate_percent: affiliateCode ? 10 : null,
      reserved_until: reservedUntil,
    }).select().single();

    setLoading(false);
    if (error) {
      setMsg({ type: "error", text: error.message });
      toast({ title: "Erro no pedido", description: error.message, variant: "destructive" });
      return;
    }
    
    // Increment coupon usage if matched
    if (matchedCoupon) {
      await supabase.from("coupons").update({ current_uses: matchedCoupon.current_uses + 1 }).eq("id", matchedCoupon.id);
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    }
    
    const txid = `TX${data.id.slice(0, 12).toUpperCase()}`;
    setOrder({
      ...data,
      txid,
      copiaecola: `00020126330014BR.GOV.BCB.PIX0111${txid}5204000053039865802BR`,
      pixAccount: selectedPix,
    });
    setOrderStatus("pending");
    setMsg({ type: "success", text: "Pedido criado! Realize o pagamento via PIX." });
    toast({ title: "🎫 Pedido criado!", description: "Realize o pagamento via PIX para confirmar seus números." });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }

  async function simulatePay() {
    if (!order) return;
    const { error } = await supabase.from("orders")
      .update({ status: "paid", reserved_until: null })
      .eq("id", order.id);
    
    if (error) {
      setMsg({ type: "error", text: error.message });
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }
    setOrderStatus("paid");
    setMsg({ type: "success", text: "✅ Pagamento confirmado! Seus títulos foram registrados." });
    toast({ title: "✅ Pagamento confirmado!", description: "Seus títulos foram registrados com sucesso. Boa sorte! 🍀" });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["all_orders"] });
  }

  function copyText(v: string) {
    navigator.clipboard.writeText(v).catch(() => {});
    setMsg({ type: "info", text: "Copiado para a área de transferência!" });
    setTimeout(() => setMsg({ type: "", text: "" }), 2000);
  }

  return (
    <div className="grid gap-4 fade-in">
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-['Syne'] font-extrabold text-base mb-4">🛒 Checkout</h2>

        {/* Mode tabs */}
        <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-4">
          {([["custom", "Quantidade livre"], ["quick", "Compra rápida"], ["wheel", "Pacote roleta"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setMode(id as any)}
              className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs transition-all ${mode === id ? "bg-secondary text-foreground border border-border" : "text-muted-foreground"}`}>
              {label}
            </button>
          ))}
        </div>

        {!user && (
          <div className="mb-4 bg-[hsla(38,92%,50%,0.1)] border border-[hsla(38,92%,50%,0.2)] text-[hsl(var(--gold))] px-4 py-3 rounded-xl text-sm">
            ⚠️ <Link to="/login" className="underline font-medium">Faça login</Link> ou <Link to="/register" className="underline font-medium">cadastre-se</Link> para comprar números.
          </div>
        )}

        {mode === "custom" && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Quantidade</label>
              <input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Cupom de desconto</label>
              <div className="flex gap-2 mt-1">
                <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="ex: GANHE5"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
              </div>
              {coupon && (
                <div className={`mt-1.5 px-3 py-2 rounded-lg text-xs ${matchedCoupon
                  ? "bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))]"
                  : "bg-destructive/10 border border-destructive/20 text-destructive"}`}>
                  {matchedCoupon
                    ? `✅ Cupom "${matchedCoupon.code}" válido! ${matchedCoupon.discount_percent}% de desconto${Number(matchedCoupon.bonus_percent) > 0 ? ` + ${matchedCoupon.bonus_percent}% bônus` : ""}`
                    : "❌ Cupom inválido, expirado ou sem usos restantes"}
                </div>
              )}
            </div>
          </div>
        )}

        {mode === "quick" && (
          <div className="mb-4">
            <label className="text-xs text-muted-foreground font-medium mb-2 block">Escolha um pacote</label>
            <div className="flex flex-wrap gap-2">
              {MOCK_QUICK_PACKS.map(p => (
                <button key={p.id} onClick={() => setSelectedQuick(p.quantity)}
                  className={`px-4 py-2.5 rounded-xl border font-['Syne'] font-bold text-sm transition-all ${selectedQuick === p.quantity ? "bg-primary/20 border-primary text-primary" : "bg-secondary border-border text-muted-foreground hover:border-border hover:text-foreground"}`}>
                  {p.quantity} nº
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === "wheel" && (
          <div className="mb-4">
            <label className="text-xs text-muted-foreground font-medium">Pacote da roleta</label>
            <select value={selectedWheelPkg} onChange={e => setSelectedWheelPkg(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
              {MOCK_WHEEL_PACKAGES.map(p => (
                <option key={p.id} value={p.id}>{p.title} — {p.quantity} nº — {formatCurrency(p.price)} — {p.spins_awarded} giro(s)</option>
              ))}
            </select>
          </div>
        )}

        {/* Affiliate + PIX */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Código de afiliado</label>
            <input value={affiliateCode} onChange={e => setAffiliateCode(e.target.value)} placeholder="ex: AFILIADO1"
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Conta PIX</label>
            <select value={pixAccountId} onChange={e => setPixAccountId(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
              {activePixAccounts.map(a => (
                <option key={a.id} value={a.id}>{a.label} — {a.bank_name}{a.is_default ? " ✓" : ""}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedPix && (
          <div className="px-3.5 py-2.5 rounded-xl bg-secondary border border-border mb-4 text-sm">
            <span className="text-muted-foreground">Conta: </span>
            <strong>{selectedPix.label}</strong> — {selectedPix.bank_name} —
            <span className="text-primary ml-1">Chave: {selectedPix.pix_key}</span>
          </div>
        )}

        {/* Total */}
        <div className="flex items-center justify-between p-4 bg-secondary rounded-xl border border-border mb-4">
          <div>
            <div className="text-xs text-muted-foreground">{currentQty} número{currentQty !== 1 ? "s" : ""}</div>
            <div className="font-['Syne'] font-extrabold text-2xl text-primary">{formatCurrency(finalTotal)}</div>
            {discount > 0 && <div className="text-xs text-muted-foreground line-through">{formatCurrency(total)}</div>}
          </div>
          {discount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
              {matchedCoupon?.discount_percent}% OFF aplicado! 🎉
            </span>
          )}
        </div>

        {msg.text && (
          <div className={`px-4 py-3 rounded-xl text-sm mb-3 ${msg.type === "error" ? "bg-destructive/10 border border-destructive/20 text-destructive" : msg.type === "success" ? "bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))]" : "bg-primary/10 border border-primary/20 text-primary"}`}>
            {msg.text}
          </div>
        )}

        <Button className="w-full py-6 text-base" onClick={createOrder}
          disabled={loading || !user || (!!order && orderStatus === "pending")}>
          {loading ? "⟳ Gerando PIX..." : !user ? "Faça login para comprar" : (!!order && orderStatus === "pending") ? "✅ PIX gerado — aguardando pagamento" : "Gerar PIX 💚"}
        </Button>
      </div>

      {/* PIX Details */}
      {order && (
        <div className={`bg-secondary border rounded-2xl p-5 grid gap-3 fade-in ${orderStatus === "paid" ? "border-[hsl(var(--green))] bg-[hsla(160,74%,41%,0.05)]" : "border-border"}`}>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-['Syne'] font-extrabold text-base">Cobrança PIX 💚</h3>
              <div className="text-xs text-muted-foreground mt-0.5">Pedido #{order.id.slice(0, 8)}</div>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${orderStatus === "paid" ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]"}`}>
              {orderStatus === "paid" ? "✅ PAGO" : "⏳ AGUARDANDO"}
            </span>
          </div>

          {/* QR Code */}
          {orderStatus !== "paid" && (
            <div className="flex flex-col items-center py-4">
              <div className="bg-white p-4 rounded-2xl shadow-lg">
                <QRCodeSVG
                  value={order.copiaecola}
                  size={200}
                  level="H"
                  includeMargin={false}
                  bgColor="#FFFFFF"
                  fgColor="#000000"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-3">Escaneie o QR Code com seu app bancário</p>
            </div>
          )}

          {/* Financial summary */}
          <div className="bg-secondary rounded-xl p-3.5 grid gap-1.5 text-sm border border-border">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            {order.discount_total > 0 && (
              <div className="flex justify-between"><span className="text-[hsl(var(--green))]">Desconto</span><span className="text-[hsl(var(--green))]">- {formatCurrency(order.discount_total)}</span></div>
            )}
            <div className="flex justify-between font-extrabold border-t border-border pt-1.5 mt-0.5">
              <span>Total</span>
              <span className="text-primary font-['Syne'] text-base">{formatCurrency(order.total)}</span>
            </div>
          </div>

          {/* PIX info rows */}
          {[
            ["TXID", order.txid],
            ["Copia e Cola PIX", order.copiaecola],
            ["Chave PIX", order.pixAccount?.pix_key],
            ["Banco", `${order.pixAccount?.label} — ${order.pixAccount?.bank_name}`],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-1.5">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</div>
              <div className="flex gap-2 items-center px-3.5 py-2.5 rounded-xl border border-border bg-card font-mono text-sm break-all">
                <span className="flex-1">{value || "—"}</span>
                {value && label !== "Banco" && (
                  <button onClick={() => copyText(value)} className="px-2 py-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all text-xs shrink-0">📋</button>
                )}
              </div>
            </div>
          ))}

          <div className="flex gap-2 flex-wrap">
            <Button variant="secondary" size="sm" onClick={() => copyText(order.copiaecola)}>📋 Copia e cola</Button>
            <Button variant="secondary" size="sm" onClick={() => copyText(order.pixAccount?.pix_key || "")}>📋 Chave PIX</Button>
          </div>

          {orderStatus !== "paid" && (
            <Button className="bg-gradient-to-r from-[hsl(var(--gold))] to-[hsl(25,95%,45%)] text-[#1a0f00] hover:shadow-lg mt-1" size="sm" onClick={simulatePay}>
              🧪 Simular pagamento confirmado (demo)
            </Button>
          )}

          {orderStatus === "paid" && (
            <div className="text-center py-4">
              <div className="text-5xl mb-2">✅</div>
              <div className="font-['Syne'] font-extrabold text-[hsl(var(--green))]">Pagamento confirmado!</div>
              <div className="text-muted-foreground text-sm mt-1">Seus títulos foram registrados. Boa sorte! 🍀</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── WHEEL ────────────────────────────────────────────────────────────────
function WheelSection() {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [credits, setCredits] = useState(3);
  const [rotation, setRotation] = useState(0);
  const [selectedPkg, setSelectedPkg] = useState(MOCK_WHEEL_PACKAGES[0].id);
  const wheelRef = useRef<SVGSVGElement>(null);

  const prizes = MOCK_PRIZES.filter(p => p.active);
  const COLORS = ["#6c5ce7", "#a78bfa", "#818cf8", "#4f46e5", "#7c3aed", "#8b5cf6", "#c4b5fd", "#ddd6fe"];

  function spin() {
    if (credits <= 0 || spinning) return;
    setSpinning(true); setResult(null);
    const weighted: any[] = [];
    for (const p of prizes) for (let i = 0; i < p.weight; i++) weighted.push(p);
    const pick = weighted[Math.floor(Math.random() * weighted.length)];
    const newRot = rotation + 1440 + Math.floor(Math.random() * 360);
    setRotation(newRot);
    if (wheelRef.current) {
      wheelRef.current.style.transition = "transform 3s cubic-bezier(0.17,0.67,0.12,0.99)";
      wheelRef.current.style.transform = `rotate(${newRot}deg)`;
    }
    setTimeout(() => { setResult(pick); setCredits(c => Math.max(0, c - 1)); setSpinning(false); }, 3200);
  }

  const size = 260;
  const cx = size / 2, cy = size / 2, r = size / 2 - 4;
  const segAngle = (2 * Math.PI) / prizes.length;

  return (
    <div className="bg-card border border-border rounded-2xl p-5 fade-in">
      <h2 className="font-['Syne'] font-extrabold text-base mb-1">🎡 Roleta da Sorte</h2>
      <p className="text-muted-foreground text-xs mb-5">Gire a roleta e concorra a prêmios em dinheiro via PIX!</p>

      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-start">
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 z-10" style={{
              borderLeft: "10px solid transparent", borderRight: "10px solid transparent",
              borderTop: "24px solid hsl(var(--gold))", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))"
            }} />
            <svg ref={wheelRef} width={size} height={size} className="block rounded-full shadow-[0_8px_40px_hsla(255,58%,65%,0.3),0_0_0_4px_hsl(var(--secondary))]">
              {prizes.map((prize, i) => {
                const startAngle = i * segAngle - Math.PI / 2;
                const endAngle = startAngle + segAngle;
                const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
                const textAngle = startAngle + segAngle / 2;
                const textR = r * 0.65;
                const tx = cx + textR * Math.cos(textAngle), ty = cy + textR * Math.sin(textAngle);
                return (
                  <g key={prize.id}>
                    <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                      fill={COLORS[i % COLORS.length]} stroke="hsl(var(--background))" strokeWidth={2} />
                    <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle"
                      fontSize={prize.type === "NONE" ? 10 : 9} fill="white" fontWeight="700"
                      transform={`rotate(${(textAngle * 180 / Math.PI)}, ${tx}, ${ty})`}
                      style={{ fontFamily: "'Syne',sans-serif" }}>
                      {prize.type === "NONE" ? "😅" : `R$${prize.pix_amount}`}
                    </text>
                  </g>
                );
              })}
              <circle cx={cx} cy={cy} r={18} fill="hsl(var(--background))" stroke="hsl(var(--secondary))" strokeWidth={3} />
              <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize={14}>🎯</text>
            </svg>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground mb-2">
              Créditos: <strong className={credits > 0 ? "text-primary" : "text-destructive"}>{credits}</strong>
            </div>
            <Button onClick={spin} disabled={spinning || credits <= 0}
              className="bg-gradient-to-r from-[hsl(var(--gold))] to-[hsl(25,95%,45%)] text-[#1a0f00] min-w-[140px]">
              {spinning ? "⟳ Girando..." : credits > 0 ? "🎡 Girar!" : "Sem créditos"}
            </Button>
          </div>
        </div>

        <div className="grid gap-3">
          {result && (
            <div className={`bg-card border rounded-2xl p-4 fade-in ${result.type !== "NONE" ? "border-[hsl(var(--gold))] bg-[hsla(38,92%,50%,0.05)]" : "border-border"}`}>
              <div className="text-3xl mb-2">{result.type !== "NONE" ? "🎉" : "😅"}</div>
              <div className="font-['Syne'] font-extrabold">{result.type !== "NONE" ? "Parabéns!" : "Não foi dessa vez"}</div>
              <div className={`mt-1 text-sm ${result.type !== "NONE" ? "text-[hsl(var(--gold))]" : "text-muted-foreground"}`}>{result.title}</div>
              {result.type !== "NONE" && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)] mt-2">
                  Você ganhou {formatCurrency(result.pix_amount)} via PIX!
                </span>
              )}
            </div>
          )}

          <div>
            <div className="font-['Syne'] font-bold text-sm mb-2">Comprar créditos de giro</div>
            <div className="grid gap-2">
              {MOCK_WHEEL_PACKAGES.map(p => (
                <div key={p.id} onClick={() => setSelectedPkg(p.id)}
                  className={`bg-card border rounded-2xl p-3 cursor-pointer transition-all ${selectedPkg === p.id ? "border-primary bg-primary/5" : "border-border hover:border-border"}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-['Syne'] font-bold text-sm">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{p.quantity} nº + {p.spins_awarded} giro(s)</div>
                    </div>
                    <div className="font-['Syne'] font-extrabold text-primary">{formatCurrency(p.price)}</div>
                  </div>
                </div>
              ))}
            </div>
            <Button className="w-full mt-2.5" onClick={() => setCredits(c => c + (MOCK_WHEEL_PACKAGES.find(p => p.id === selectedPkg)?.spins_awarded || 1))}>
              🛒 Comprar pacote (demo)
            </Button>
          </div>

          <div>
            <div className="font-['Syne'] font-bold text-sm mb-2">Prêmios disponíveis</div>
            <div className="grid gap-1.5">
              {prizes.map((p, i) => (
                <div key={p.id} className="flex gap-2.5 items-center px-2.5 py-2 rounded-lg bg-secondary">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="flex-1 text-xs">{p.title}</span>
                  {p.stock_total && <span className="text-[11px] text-muted-foreground">{p.stock_total - p.stock_won} restam</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
