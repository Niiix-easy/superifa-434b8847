import { useState, useEffect, useRef, useCallback } from "react";
import { useSEO } from "@/hooks/useSEO";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useCampaignBySlug, usePixAccounts, useCoupons } from "@/hooks/useSupabaseQuery";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  formatCurrency, uid,
  MOCK_WHEEL_PACKAGES, MOCK_PRIZES,
} from "@/lib/mockData";
import BuyerRanking from "@/components/campaign/BuyerRanking";
import SocialShare from "@/components/campaign/SocialShare";
import RecentActivity from "@/components/campaign/RecentActivity";

const QUICK_SELECT = [
  { qty: 250, label: "+250", popular: false },
  { qty: 400, label: "+400", popular: true },
  { qty: 800, label: "+800", popular: false },
  { qty: 1200, label: "+1200", popular: false },
  { qty: 2000, label: "+2000", popular: false },
  { qty: 3000, label: "+3000", popular: false },
];

export default function CampaignDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: campaign, isLoading } = useCampaignBySlug(slug || "");
  const { user } = useAuth();

  const ogImage = campaign?.cover_url ? campaign.cover_url.split(",")[0].trim() : undefined;
  useSEO({
    title: campaign?.title || "Campanha",
    description: campaign?.description || "Participe no SuperIfa!",
    canonical: `https://superifa.lovable.app/campanha/${slug}`,
    image: ogImage,
  });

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
    <div className="fade-in max-w-[640px] mx-auto">
      <Link to="/campanhas" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </Link>

      {/* Hero Image Banner */}
      <CampaignBanner campaign={campaign} />

      {/* Progress */}
      <CampaignProgress campaign={campaign} />

      {/* Meus Títulos & Roleta */}
      {user && (
        <div className="flex gap-2 mb-3">
          <Link to="/meus-titulos" className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary border border-border rounded-2xl text-sm font-semibold hover:bg-secondary/80 transition-colors">
            🎫 Meus títulos
          </Link>
          <Link to="/roleta" className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary/15 to-[hsla(280,60%,55%,0.15)] border border-primary/25 rounded-2xl text-sm font-semibold text-primary hover:from-primary/20 hover:to-[hsla(280,60%,55%,0.2)] transition-colors">
            🎡 Roleta da Sorte
          </Link>
        </div>
      )}

      {/* Price */}
      <div className="text-center py-3 mb-3">
        <span className="text-xs text-muted-foreground">Por apenas</span>
        <div className="font-['Syne'] font-extrabold text-3xl text-primary mt-0.5">
          {formatCurrency(campaign.price_per_ticket)}
        </div>
      </div>

      {/* Checkout */}
      <CheckoutSection campaign={campaign} user={user} />

      {/* Social Share */}
      <SocialShare campaignTitle={campaign.title} campaignSlug={campaign.slug} campaignId={campaign.id} />

      {/* Buyer Ranking */}
      <BuyerRanking campaignId={campaign.id} />

      {/* Recent Activity Feed */}
      <RecentActivity campaignId={campaign.id} />

      {/* Description */}
      <div className="bg-card border border-border rounded-2xl p-5 mt-4">
        <h3 className="font-['Syne'] font-bold text-sm mb-3 flex items-center gap-2">
          📋 Descrição / Regulamento
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {campaign.description || "Sem descrição disponível."}
        </p>
      </div>

      {/* Campaign Info */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="text-xs text-muted-foreground">Meta</div>
          <div className="font-['Syne'] font-extrabold text-sm">{campaign.meta_numeros.toLocaleString("pt-BR")}</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="text-xs text-muted-foreground">Fechamento</div>
          <div className="font-['Syne'] font-bold text-sm">{campaign.close_mode}</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="text-xs text-muted-foreground">Status</div>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
            ● Ativa
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── BANNER WITH CAROUSEL ────────────────────────────────────────────────
function CampaignBanner({ campaign }: { campaign: any }) {
  const mediaItems: string[] = campaign.cover_url
    ? campaign.cover_url.split(",").map((u: string) => u.trim()).filter(Boolean)
    : [];
  const [current, setCurrent] = useState(0);
  const hasMedia = mediaItems.length > 0;
  const total = Math.max(mediaItems.length, 1);

  const prev = () => setCurrent(c => (c - 1 + total) % total);
  const next = () => setCurrent(c => (c + 1) % total);

  function getYoutubeId(url: string): string | null {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  // Auto-advance every 5s (only for non-video items)
  useEffect(() => {
    if (mediaItems.length <= 1) return;
    const currentUrl = mediaItems[current];
    const isVideo = currentUrl && (currentUrl.includes("youtube.com") || currentUrl.includes("youtu.be"));
    if (isVideo) return; // Don't auto-advance on videos
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [mediaItems.length, current]);

  return (
    <div className="relative rounded-2xl overflow-hidden mb-3 group">
      {hasMedia ? (
        <div className="relative w-full h-[220px] md:h-[300px]">
          {mediaItems.map((url, i) => {
            const ytId = getYoutubeId(url);
            if (ytId) {
              return (
                <div key={i} className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${i === current ? "opacity-100 z-10" : "opacity-0 z-0"}`}>
                  {i === current ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={`Video ${i + 1}`}
                    />
                  ) : (
                    <div className="w-full h-full bg-card flex items-center justify-center">
                      <span className="text-4xl">▶️</span>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <img
                key={i}
                src={url}
                alt={`${campaign.title} ${i + 1}`}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${i === current ? "opacity-100" : "opacity-0"}`}
              />
            );
          })}
        </div>
      ) : (
        <div className="w-full h-[220px] md:h-[300px] flex items-center justify-center text-7xl"
          style={{ background: "linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--card)))" }}>
          🎯
        </div>
      )}

      {/* Carousel controls */}
      {mediaItems.length > 1 && (
        <>
          <button onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80 z-20">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80 z-20">
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Counter */}
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-background/60 backdrop-blur-sm text-[11px] font-bold z-20">
            {current + 1}/{mediaItems.length}
          </div>

          {/* Dots */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {mediaItems.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === current ? "bg-primary w-5" : "bg-foreground/40"}`} />
            ))}
          </div>
        </>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent pointer-events-none z-10" />
      <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
        <h1 className="font-['Syne'] font-extrabold text-xl md:text-2xl text-foreground drop-shadow-lg">
          {campaign.title}
        </h1>
        {campaign.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 drop-shadow-lg">
            {campaign.description}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── CAMPAIGN PROGRESS ──────────────────────────────────────────────────
function CampaignProgress({ campaign }: { campaign: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: soldCount } = useQuery({
    queryKey: ["campaign_sold", campaign.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("quantity_paid, bonus_tickets_total")
        .eq("campaign_id", campaign.id)
        .in("status", ["paid", "confirmed"]);
      return (data || []).reduce((sum: number, o: any) => sum + (o.quantity_paid || 0) + (o.bonus_tickets_total || 0), 0);
    },
    staleTime: 15_000,
  });

  // Realtime: refresh on order changes for this campaign + toast notifications
  useEffect(() => {
    const channel = supabase
      .channel(`orders_progress_${campaign.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `campaign_id=eq.${campaign.id}` },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ["campaign_sold", campaign.id] });
          const newStatus = payload.new?.status;
          const oldStatus = payload.old?.status;
          if (newStatus === "paid" && oldStatus !== "paid") {
            const qty = (payload.new.quantity_paid || 0) + (payload.new.bonus_tickets_total || 0);
            toast({
              title: "🎉 Nova compra!",
              description: `Alguém acabou de comprar ${qty} número${qty !== 1 ? "s" : ""}!`,
            });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders", filter: `campaign_id=eq.${campaign.id}` },
        () => { queryClient.invalidateQueries({ queryKey: ["campaign_sold", campaign.id] }); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [campaign.id, queryClient, toast]);

  const sold = soldCount || 0;
  const meta = campaign.meta_numeros || 1;
  const pct = Math.min((sold / meta) * 100, 100);
  const firedRef = useRef(false);

  // Confetti when reaching 100%
  useEffect(() => {
    if (pct >= 100 && !firedRef.current) {
      firedRef.current = true;
      import("canvas-confetti").then(({ default: confetti }) => {
        const end = Date.now() + 2500;
        const fire = () => {
          confetti({ particleCount: 80, spread: 100, origin: { y: 0.6 }, colors: ["#7c3aed", "#f59e0b", "#10b981", "#ec4899"] });
          if (Date.now() < end) requestAnimationFrame(fire);
        };
        fire();
      });
    }
    if (pct < 100) firedRef.current = false;
  }, [pct]);

  const isComplete = pct >= 100;

  return (
    <div className={`bg-card border rounded-2xl p-4 mb-3 transition-all duration-500 ${isComplete ? "border-primary shadow-[0_0_20px_hsla(var(--primary)/0.2)]" : "border-border"}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
          {isComplete ? "🎉" : "📊"} Progresso
        </span>
        <span className={`text-xs font-bold ${isComplete ? "text-[hsl(var(--gold))]" : "text-primary"}`}>
          {pct.toFixed(1)}%
          {isComplete && <span className="ml-1 text-[10px]">META ATINGIDA!</span>}
        </span>
      </div>
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full transition-all duration-700 ${isComplete ? "bg-gradient-to-r from-[hsl(var(--gold))] via-primary to-[hsl(var(--gold))] animate-pulse" : "bg-gradient-to-r from-primary to-[hsl(var(--gold))]"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-1.5">
        <span className="text-[11px] text-muted-foreground">{sold.toLocaleString("pt-BR")} vendidos</span>
        <span className="text-[11px] text-muted-foreground">Meta: {meta.toLocaleString("pt-BR")}</span>
      </div>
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
  
  const [quantity, setQuantity] = useState(59);
  const [coupon, setCoupon] = useState("");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [pixAccountId, setPixAccountId] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [orderStatus, setOrderStatus] = useState<string>("pending");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [showExtras, setShowExtras] = useState(false);

  // Fetch platform settings for enforcement
  const { data: platformSettings } = useQuery({
    queryKey: ["platform_settings_checkout"],
    queryFn: async () => {
      const { data } = await supabase.from("platform_settings").select("key, value");
      const map: Record<string, any> = {};
      (data || []).forEach((r: any) => { map[r.key] = r.value; });
      return map;
    },
    staleTime: 30_000,
  });

  const opStart = Number(platformSettings?.operating_hours_start ?? 0);
  const opEnd = Number(platformSettings?.operating_hours_end ?? 24);
  const maxTickets = Number(platformSettings?.max_tickets_per_user ?? 0);
  const minPurchase = Number(platformSettings?.min_purchase_quantity ?? 1);

  // Check if currently within operating hours
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const isWithinOperatingHours = opStart === 0 && opEnd === 24 ? true :
    opStart < opEnd ? currentHour >= opStart && currentHour < opEnd :
    currentHour >= opStart || currentHour < opEnd;
  const hasCustomHours = !(opStart === 0 && opEnd === 24);

  // Enforce min purchase quantity on quantity setter
  const safeSetQuantity = (val: number) => {
    setQuantity(Math.max(minPurchase, val));
  };

  // Enforce max tickets (0 = unlimited)
  const isOverLimit = maxTickets > 0 && quantity > maxTickets;

  useEffect(() => {
    if (activePixAccounts.length > 0 && !pixAccountId) {
      const def = activePixAccounts.find(a => a.is_default);
      setPixAccountId(def?.id || activePixAccounts[0].id);
    }
  }, [activePixAccounts, pixAccountId]);

  // Adjust quantity to min if needed once settings load
  useEffect(() => {
    if (minPurchase > 1 && quantity < minPurchase) {
      setQuantity(minPurchase);
    }
  }, [minPurchase]);

  const selectedPix = activePixAccounts.find(a => a.id === pixAccountId) || activePixAccounts[0];
  const total = quantity * campaign.price_per_ticket;

  const matchedCoupon = (coupons || []).find((c: any) => 
    c.code.toLowerCase() === coupon.toLowerCase() && c.is_active && 
    (!c.max_uses || c.current_uses < c.max_uses) &&
    (!c.expires_at || new Date(c.expires_at) > new Date())
  );
  const discount = matchedCoupon ? total * (Number(matchedCoupon.discount_percent) / 100) : 0;
  const bonusTickets = matchedCoupon ? Math.floor(quantity * (Number(matchedCoupon.bonus_percent) / 100)) : 0;
  const finalTotal = total - discount;

  const purchaseBlocked = !isWithinOperatingHours || isOverLimit;

  // Countdown to next opening time
  const [countdown, setCountdown] = useState("");
  useEffect(() => {
    if (isWithinOperatingHours || !hasCustomHours) {
      setCountdown("");
      return;
    }
    const tick = () => {
      const n = new Date();
      const openH = Math.floor(opStart);
      const openM = Math.round((opStart % 1) * 60);
      const target = new Date(n);
      target.setHours(openH, openM, 0, 0);
      if (target <= n) target.setDate(target.getDate() + 1);
      const diff = target.getTime() - n.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isWithinOperatingHours, hasCustomHours, opStart]);

  async function createOrder() {
    if (!user) {
      setMsg({ type: "error", text: "Faça login para comprar números." });
      return;
    }
    if (!isWithinOperatingHours) {
      const startF = String(Math.floor(opStart)).padStart(2, "0") + ":" + String(Math.round((opStart % 1) * 60)).padStart(2, "0");
      const endF = String(Math.floor(opEnd)).padStart(2, "0") + ":" + String(Math.round((opEnd % 1) * 60)).padStart(2, "0");
      setMsg({ type: "error", text: `⏰ Compras disponíveis apenas entre ${startF} e ${endF}.` });
      return;
    }
    if (quantity < minPurchase) {
      setMsg({ type: "error", text: `Quantidade mínima de compra: ${minPurchase} títulos.` });
      return;
    }
    if (maxTickets > 0 && quantity > maxTickets) {
      setMsg({ type: "error", text: `Limite máximo: ${maxTickets} títulos por usuário.` });
      return;
    }
    setLoading(true);
    setMsg({ type: "", text: "" });

    const reservedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    
    const { data, error } = await supabase.from("orders").insert({
      user_id: user.id,
      campaign_id: campaign.id,
      quantity_paid: quantity,
      bonus_tickets_total: bonusTickets,
      subtotal: total,
      discount_total: discount,
      total: finalTotal,
      status: "pending",
      purchase_type: "CUSTOM_QTY",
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

  const formatHour = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
  // hasCustomHours moved up near opStart/opEnd

  return (
    <div className="grid gap-3 fade-in">
      {/* Platform rules info banner - always visible */}
      {(hasCustomHours || maxTickets > 0 || minPurchase > 1) && (
        <div className="bg-accent/50 border border-border rounded-2xl p-4 text-sm space-y-1.5">
          <p className="font-['Syne'] font-bold text-xs flex items-center gap-2 mb-2">
            ℹ️ Regras de compra
          </p>
          {hasCustomHours && (
            <div className={`flex flex-col gap-1 ${!isWithinOperatingHours ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
              <div className="flex items-center gap-2">
                ⏰ Horário: {formatHour(opStart)} às {formatHour(opEnd)}
                {!isWithinOperatingHours && <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 border border-destructive/20">Fora do horário</span>}
              </div>
              {!isWithinOperatingHours && countdown && (
                <div className="flex items-center gap-2 text-xs">
                  🕐 Abre em: <span className="font-mono font-bold text-primary">{countdown}</span>
                </div>
              )}
            </div>
          )}
          {maxTickets > 0 && (
            <div className={`flex items-center gap-2 ${isOverLimit ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
              📦 Máximo por pedido: {maxTickets.toLocaleString("pt-BR")} títulos
              {isOverLimit && <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 border border-destructive/20">Limite excedido</span>}
            </div>
          )}
          {minPurchase > 1 && (
            <div className="text-muted-foreground flex items-center gap-2">
              🎫 Mínimo por pedido: {minPurchase.toLocaleString("pt-BR")} títulos
            </div>
          )}
        </div>
      )}
      {/* Promotion badges */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base">📣</span>
          <span className="font-['Syne'] font-bold text-sm">Promoção</span>
          <span className="text-xs text-muted-foreground">Compre mais barato!</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_SELECT.map(p => {
            const packTotal = p.qty * campaign.price_per_ticket;
            const discountedTotal = packTotal * 0.7;
            return (
              <span key={p.qty} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary border border-border">
                {p.qty.toLocaleString("pt-BR")} POR {formatCurrency(discountedTotal)}
                <span className="text-[10px] font-bold text-[hsl(var(--green))]">-30%</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Quick quantity buttons */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="text-xs text-muted-foreground text-center mb-3">Quanto mais títulos, mais chances de ganhar!</p>
        
        <div className="grid grid-cols-3 gap-2 mb-4">
          {QUICK_SELECT.map(p => (
            <button
              key={p.qty}
              onClick={() => safeSetQuantity(p.qty)}
              className={`relative py-3 px-2 rounded-xl border-2 font-['Syne'] font-extrabold text-lg transition-all ${
                quantity === p.qty 
                  ? "border-primary bg-primary/10 text-primary" 
                  : "border-border bg-card text-foreground hover:border-primary/50"
              }`}
            >
              {p.popular && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-[hsl(var(--gold))] text-accent-foreground whitespace-nowrap">
                  Mais popular
                </span>
              )}
              {p.label}
              <div className="text-[10px] font-medium text-muted-foreground mt-0.5">SELECIONAR</div>
            </button>
          ))}
        </div>

        {/* Custom quantity with +/- */}
        <div className="flex items-center gap-3 justify-center mb-4">
          <button
            onClick={() => safeSetQuantity(Math.max(minPurchase, quantity - 10))}
            className="w-10 h-10 rounded-xl border border-border bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={e => safeSetQuantity(Number(e.target.value))}
            className="w-24 text-center py-2.5 rounded-xl border border-border bg-secondary text-foreground font-['Syne'] font-bold text-lg outline-none focus:border-primary"
          />
          <button
            onClick={() => safeSetQuantity(quantity + 10)}
            className="w-10 h-10 rounded-xl border border-border bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {!user && (
          <div className="mb-4 bg-[hsla(38,92%,50%,0.1)] border border-[hsla(38,92%,50%,0.2)] text-[hsl(var(--gold))] px-4 py-3 rounded-xl text-sm">
            ⚠️ <Link to="/login" className="underline font-medium">Faça login</Link> ou <Link to="/register" className="underline font-medium">cadastre-se</Link> para comprar números.
          </div>
        )}

        {/* Extras toggle */}
        <button
          onClick={() => setShowExtras(!showExtras)}
          className="w-full text-xs text-muted-foreground hover:text-foreground text-center py-2 mb-2 transition-colors"
        >
          {showExtras ? "▲ Ocultar opções extras" : "▼ Cupom, afiliado e conta PIX"}
        </button>

        {showExtras && (
          <div className="grid gap-3 mb-4 fade-in">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Cupom de desconto</label>
              <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="ex: GANHE5"
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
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
            <div>
              <label className="text-xs text-muted-foreground font-medium">Código de afiliado</label>
              <input value={affiliateCode} onChange={e => setAffiliateCode(e.target.value)} placeholder="ex: AFILIADO1"
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            {activePixAccounts.length > 1 && (
              <div>
                <label className="text-xs text-muted-foreground font-medium">Conta PIX</label>
                <select value={pixAccountId} onChange={e => setPixAccountId(e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
                  {activePixAccounts.map(a => (
                    <option key={a.id} value={a.id}>{a.label} — {a.bank_name}{a.is_default ? " ✓" : ""}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {msg.text && (
          <div className={`px-4 py-3 rounded-xl text-sm mb-3 ${msg.type === "error" ? "bg-destructive/10 border border-destructive/20 text-destructive" : msg.type === "success" ? "bg-[hsla(160,74%,41%,0.1)] border border-[hsla(160,74%,41%,0.2)] text-[hsl(var(--green))]" : "bg-primary/10 border border-primary/20 text-primary"}`}>
            {msg.text}
          </div>
        )}

        {/* CTA Button */}
        <Button
          className="w-full py-6 text-base rounded-xl font-['Syne'] font-bold"
          style={{ backgroundImage: "linear-gradient(135deg, hsl(var(--primary)), hsl(255, 70%, 55%))" }}
          onClick={createOrder}
          disabled={loading || !user || purchaseBlocked || (!!order && orderStatus === "pending")}
        >
          {loading ? "⟳ Gerando PIX..." : !user ? "Faça login para participar" : (!!order && orderStatus === "pending") ? "✅ PIX gerado — aguardando pagamento" : (
            <span className="flex items-center gap-2">
              ✅ Quero participar <span className="opacity-80">{formatCurrency(finalTotal)}</span>
            </span>
          )}
        </Button>

        {discount > 0 && (
          <div className="text-center mt-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
              {matchedCoupon?.discount_percent}% OFF aplicado! 🎉
            </span>
          </div>
        )}
      </div>

      {/* PIX Details */}
      {order && (
        <div className={`bg-card border rounded-2xl p-5 grid gap-3 fade-in ${orderStatus === "paid" ? "border-[hsl(var(--green))] bg-[hsla(160,74%,41%,0.05)]" : "border-border"}`}>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-['Syne'] font-extrabold text-base">Cobrança PIX 💚</h3>
              <div className="text-xs text-muted-foreground mt-0.5">Pedido #{order.id.slice(0, 8)}</div>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${orderStatus === "paid" ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]"}`}>
              {orderStatus === "paid" ? "✅ PAGO" : "⏳ AGUARDANDO"}
            </span>
          </div>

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

          <div className="bg-secondary rounded-xl p-3.5 grid gap-1.5 text-sm border border-border">
            <div className="flex justify-between"><span className="text-muted-foreground">Quantidade</span><span>{quantity} números</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            {order.discount_total > 0 && (
              <div className="flex justify-between"><span className="text-[hsl(var(--green))]">Desconto</span><span className="text-[hsl(var(--green))]">- {formatCurrency(order.discount_total)}</span></div>
            )}
            <div className="flex justify-between font-extrabold border-t border-border pt-1.5 mt-0.5">
              <span>Total</span>
              <span className="text-primary font-['Syne'] text-base">{formatCurrency(order.total)}</span>
            </div>
          </div>

          {[
            ["TXID", order.txid],
            ["Copia e Cola PIX", order.copiaecola],
            ["Chave PIX", order.pixAccount?.pix_key],
            ["Banco", `${order.pixAccount?.label} — ${order.pixAccount?.bank_name}`],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-1.5">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{label}</div>
              <div className="flex gap-2 items-center px-3.5 py-2.5 rounded-xl border border-border bg-secondary font-mono text-sm break-all">
                <span className="flex-1">{value || "—"}</span>
                {value && label !== "Banco" && (
                  <button onClick={() => copyText(value)} className="px-2 py-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-all text-xs shrink-0">📋</button>
                )}
              </div>
            </div>
          ))}

          <div className="flex gap-2 flex-wrap">
            <Button variant="secondary" size="sm" onClick={() => copyText(order.copiaecola)}>📋 Copia e cola</Button>
            <Button variant="secondary" size="sm" onClick={() => copyText(order.pixAccount?.pix_key || "")}>📋 Chave PIX</Button>
          </div>

          {orderStatus !== "paid" && (
            <Button className="bg-gradient-to-r from-[hsl(var(--gold))] to-[hsl(25,95%,45%)] text-accent-foreground hover:shadow-lg mt-1" size="sm" onClick={simulatePay}>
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
