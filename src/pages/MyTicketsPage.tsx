import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useCampaigns, useOrders } from "@/hooks/useSupabaseQuery";
import { formatCurrency, formatDate } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { usePagination } from "@/hooks/usePagination";
import PaginationControls from "@/components/PaginationControls";
import { useSEO } from "@/hooks/useSEO";

export default function MyTicketsPage() {
  const { user, profile } = useAuth();
  const { data: orders } = useOrders(user?.id);
  const { data: campaigns } = useCampaigns();
  const [activeTab, setActiveTab] = useState<"orders" | "tickets">("orders");

  const myOrders = orders || [];
  const { paginated, page, setPage, totalPages, totalItems, from, to } = usePagination(myOrders, { perPage: 8 });

  useSEO({ 
    title: page > 1 ? `Meus Títulos (Página ${page})` : "Meus Títulos", 
    description: "Acesse seus números da sorte e histórico de pedidos na SuperIfa.",
    canonical: page > 1 ? `https://superifa.lovable.app/meus-titulos?page=${page}` : "https://superifa.lovable.app/meus-titulos",
    jsonLD: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Meus Títulos - SuperIfa",
      "description": "Área do usuário para consulta de números da sorte"
    }
  });

  if (!user) return (
    <div className="bg-card border border-border rounded-2xl p-12 text-center fade-in">
      <div className="text-5xl mb-4">🔐</div>
      <h2 className="font-['Syne'] font-extrabold text-xl mb-2">Faça login para ver seus títulos</h2>
      <p className="text-muted-foreground text-sm mb-6">Acesse sua conta para ver números e créditos.</p>
      <div className="flex gap-3 justify-center">
        <Link to="/login"><Button>Entrar</Button></Link>
        <Link to="/register"><Button variant="secondary">Criar conta</Button></Link>
      </div>
    </div>
  );

  const statusBadge = (s: string) => {
    if (s === "paid") return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">✅ Pago</span>;
    if (s === "pending") return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]">⏳ Pendente</span>;
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-destructive/15 text-destructive border border-destructive/25">❌ Expirado</span>;
  };

  const getCampaignTitle = (id: string | null) => campaigns?.find(c => c.id === id)?.title || id || "—";

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="font-['Syne'] font-extrabold text-xl">🎫 Meus Títulos</h1>
        <p className="text-sm text-muted-foreground mt-1">Olá, {profile?.name || user.email}! Aqui estão seus pedidos.</p>
      </div>

      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-6">
        {[
          { id: "orders" as const, label: `📋 Pedidos (${myOrders.length})` },
          { id: "tickets" as const, label: "🎫 Números" },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${activeTab === t.id ? "bg-secondary text-foreground border border-border" : "text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "orders" && (
        <>
          <div className="grid gap-3">
            {paginated.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">Nenhum pedido ainda.</div>
            ) : paginated.map((o, i) => (
              <div key={o.id} className="bg-card border border-border rounded-2xl p-4 fade-in" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="flex gap-4 items-start flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <div className="flex gap-2 items-center mb-2 flex-wrap">
                      {statusBadge(o.status)}
                      <span className="text-[11px] text-muted-foreground font-mono">#{o.id.slice(0, 8)}</span>
                      {o.coupon_code && <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">🏷 {o.coupon_code}</span>}
                    </div>
                    <div className="font-['Syne'] font-bold text-sm mb-1">{getCampaignTitle(o.campaign_id)}</div>
                    <div className="text-xs text-muted-foreground">
                      {o.purchase_type === "WHEEL_PACKAGE" ? "📦 Pacote Roleta" : "🎫 Compra avulsa"} — {o.quantity_paid} número{o.quantity_paid !== 1 ? "s" : ""}
                      {o.bonus_tickets_total > 0 && <span className="text-[hsl(var(--green))]"> +{o.bonus_tickets_total} bônus</span>}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1">{formatDate(o.created_at)}</div>
                  </div>
                  <div className="text-right">
                    {o.discount_total > 0 && <div className="text-[11px] text-muted-foreground line-through">{formatCurrency(o.subtotal)}</div>}
                    <div className="font-['Syne'] font-extrabold text-lg text-primary">{formatCurrency(o.total)}</div>
                    {o.discount_total > 0 && <div className="text-[11px] text-[hsl(var(--green))]">-{formatCurrency(o.discount_total)} desconto</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <PaginationControls page={page} totalPages={totalPages} totalItems={totalItems} from={from} to={to} onPageChange={setPage} />
        </>
      )}

      {activeTab === "tickets" && (
        <div>
          <div className="bg-card border border-border rounded-2xl p-4 mb-4">
            <div className="flex gap-3 items-center">
              <span className="font-['Syne'] font-extrabold text-2xl text-primary">
                {myOrders.filter(o => o.status === "paid").reduce((s, o) => s + o.quantity_paid + o.bonus_tickets_total, 0)}
              </span>
              <div>
                <div className="font-semibold">Títulos ativos</div>
                <div className="text-xs text-muted-foreground">Em campanhas participando</div>
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(campaigns || []).map(c => {
              const cOrders = myOrders.filter(o => o.campaign_id === c.id && o.status === "paid");
              const total = cOrders.reduce((s, o) => s + o.quantity_paid + o.bonus_tickets_total, 0);
              if (!total) return null;
              return (
                <div key={c.id} className="bg-gradient-to-br from-secondary to-card border border-border rounded-2xl p-4 relative overflow-hidden">
                  <div className="absolute -top-8 -right-8 w-20 h-20 rounded-full bg-primary/5" />
                  <div className="text-2xl mb-1">🎯</div>
                  <div className="font-['Syne'] font-extrabold text-[15px]">{c.title}</div>
                  <div className="font-['Syne'] font-extrabold text-2xl text-primary mt-1">{total}</div>
                  <div className="text-xs text-muted-foreground">número{total !== 1 ? "s" : ""} registrado{total !== 1 ? "s" : ""}</div>
                  <Link to={`/campanha/${c.slug}`}><Button variant="secondary" size="sm" className="mt-3">Ver campanha</Button></Link>
                </div>
              );
            }).filter(Boolean)}
          </div>
        </div>
      )}
    </div>
  );
}
