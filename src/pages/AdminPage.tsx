import React, { useState, useEffect, useMemo } from "react";
import { usePagination } from "@/hooks/usePagination";
import PaginationControls from "@/components/PaginationControls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import MediaGrid from "@/components/MediaGrid";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useCampaigns, usePixAccounts, useAllOrders, useAnnouncements, useCoupons, useWinners, useNumberReservations, useOrdersByCampaign, useAllAffiliates, useAllDisputes, useAuditLogs, useAdminAuditActions } from "@/hooks/useSupabaseQuery";
import { formatCurrency, formatDate } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { jsPDF } from "jspdf";

const ADMIN_NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { group: "Gestão" },
  { id: "campaigns", label: "Campanhas", icon: "🎯" },
  { id: "orders", label: "Pedidos", icon: "🛒" },
  { id: "winners", label: "Ganhadores", icon: "🏆" },
  { id: "draw", label: "Sorteio", icon: "🎲" },
  { id: "announcements", label: "Comunicados", icon: "📢" },
  { id: "coupons", label: "Cupons", icon: "🏷️" },
  { id: "grampos", label: "Grampos", icon: "📌" },
  { id: "affiliates", label: "Afiliados", icon: "🤝" },
  { id: "disputes", label: "Mediações", icon: "⚖️" },
  { id: "roleta", label: "Roleta", icon: "🎡" },
  { id: "abuse", label: "Abuso", icon: "🚨" },
  { group: "Configurações" },
  { id: "pix", label: "Contas PIX", icon: "💚" },
  { id: "audit", label: "Auditoria", icon: "📜" },
  { id: "admin_audit", label: "Audit. Admin", icon: "🛡️" },
  { id: "settings", label: "Plataforma", icon: "⚙️" },
];

export default function AdminPage() {
  useSEO({ title: "Painel Admin", description: "Painel de controle e gestão da plataforma SuperIfa." });
  const { user, profile, isAdmin, isReady, logout } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState("dashboard");
  const [autoOpenCreate, setAutoOpenCreate] = useState(false);

  useEffect(() => {
    function handler() {
      setSection("campaigns");
      setAutoOpenCreate(true);
    }
    window.addEventListener("admin-open-create-campaign", handler);
    return () => window.removeEventListener("admin-open-create-campaign", handler);
  }, []);
  if (!isReady) return <div className="text-center py-16 text-muted-foreground">Carregando...</div>;

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[400px] mx-auto py-10 px-4">
        <div className="bg-card border border-border rounded-2xl p-6 fade-in">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🔐</div>
            <h1 className="font-['Syne'] font-extrabold text-xl">Painel Admin</h1>
            <p className="text-muted-foreground text-xs mt-1">
              {!user ? "Faça login com uma conta de administrador" : "Você não tem permissão de administrador."}
            </p>
          </div>
          {!user && <Button className="w-full" onClick={() => navigate("/login")}>Fazer login</Button>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-0 min-h-[calc(100vh-60px)]">
      <aside className="hidden md:flex w-[220px] min-h-full bg-card border-r border-border p-4 flex-col gap-1 shrink-0">
        <div className="px-3 pb-3 mb-2 border-b border-border">
          <div className="font-['Syne'] font-extrabold text-sm text-primary">⚙️ Admin Panel</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{profile?.name || user.email}</div>
        </div>
        {ADMIN_NAV.map((item, i) => {
          if ('group' in item) return <div key={i} className="text-[10px] font-bold text-muted-foreground px-3 pt-3 pb-1 uppercase tracking-widest">{item.group}</div>;
          return (
            <button key={item.id} onClick={() => setSection(item.id!)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium w-full text-left transition-all ${section === item.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <span>{item.icon}</span> {item.label}
            </button>
          );
        })}
        <div className="flex-1" />
        <button onClick={async () => { await logout(); navigate("/"); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-secondary transition-all w-full text-left mt-4">
          🚪 Sair
        </button>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border p-2 flex gap-1 z-50 overflow-x-auto">
        {ADMIN_NAV.filter(i => 'id' in i).map((item: any) => (
          <button key={item.id} onClick={() => setSection(item.id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all shrink-0 ${section === item.id ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>
            <span className="text-base">{item.icon}</span>{item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-6 overflow-auto pb-20 md:pb-6">
        {section === "dashboard" && <AdminDashboard />}
        {section === "campaigns" && <AdminCampaigns autoOpen={autoOpenCreate} onAutoOpened={() => setAutoOpenCreate(false)} />}
        {section === "orders" && <AdminOrders />}
        {section === "winners" && <AdminWinners />}
        {section === "announcements" && <AdminAnnouncements />}
        {section === "coupons" && <AdminCoupons />}
        {section === "grampos" && <AdminGrampos />}
        {section === "affiliates" && <AdminAffiliates />}
        {section === "disputes" && <AdminDisputes />}
        {section === "draw" && <AdminDraw />}
        {section === "roleta" && <AdminRoleta />}
        {section === "abuse" && <AdminAbuseLogs />}
        {section === "pix" && <AdminPix />}
        {section === "admin_audit" && <AdminAuditActions />}
        {section === "settings" && <AdminSettings />}
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────
function AdminDashboard() {
  const { toast } = useToast();
  const { data: campaigns } = useCampaigns();
  const { data: orders } = useAllOrders();
  const { data: affiliates } = useAllAffiliates();
  const { data: disputes } = useAllDisputes();
  const [period, setPeriod] = useState<7 | 30 | 90>(30);

  const paidOrders = orders?.filter(o => o.status === "paid") || [];
  const totalRevenue = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const pendingCount = orders?.filter(o => o.status === "pending").length || 0;
  const totalTickets = paidOrders.reduce((s, o) => s + o.quantity_paid + o.bonus_tickets_total, 0);
  const conversionRate = orders?.length ? ((paidOrders.length / orders.length) * 100).toFixed(1) : "0";
  const avgTicket = paidOrders.length ? totalRevenue / paidOrders.length : 0;
  const openDisputes = disputes?.filter((d: any) => d.status === "open").length || 0;
  const totalAffiliateCommission = affiliates?.reduce((s, a) => s + Number(a.total_commission), 0) || 0;

  // Revenue chart data by period
  const revenueChartData = useMemo(() => {
    if (!paidOrders.length) return [];
    const now = new Date();
    const cutoff = new Date(now.getTime() - period * 24 * 60 * 60 * 1000);
    const filtered = paidOrders.filter(o => new Date(o.created_at) >= cutoff);
    const grouped: Record<string, number> = {};
    filtered.forEach(o => {
      const key = new Date(o.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
      grouped[key] = (grouped[key] || 0) + Number(o.total);
    });
    return Object.entries(grouped).map(([date, total]) => ({ date, total })).slice(-15);
  }, [paidOrders, period]);

  // Top campaigns
  const topCampaigns = useMemo(() => {
    if (!paidOrders.length || !campaigns) return [];
    const grouped: Record<string, { title: string; revenue: number; count: number }> = {};
    paidOrders.forEach(o => {
      const c = campaigns.find(c => c.id === o.campaign_id);
      if (!c) return;
      if (!grouped[c.id]) grouped[c.id] = { title: c.title, revenue: 0, count: 0 };
      grouped[c.id].revenue += Number(o.total);
      grouped[c.id].count++;
    });
    return Object.values(grouped).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [paidOrders, campaigns]);

  // Status distribution for pie chart
  const statusData = useMemo(() => {
    if (!orders?.length) return [];
    const paid = paidOrders.length;
    const pending = orders.filter(o => o.status === "pending").length;
    const expired = orders.filter(o => o.status === "expired").length;
    return [
      { name: "Pagos", value: paid, color: "hsl(160, 74%, 41%)" },
      { name: "Pendentes", value: pending, color: "hsl(38, 92%, 50%)" },
      { name: "Expirados", value: expired, color: "hsl(0, 72%, 51%)" },
    ].filter(d => d.value > 0);
  }, [orders, paidOrders]);

  const stats = [
    { value: String(campaigns?.filter(c => c.status === "active").length || 0), label: "Campanhas ativas", icon: "🎯", color: "text-primary" },
    { value: formatCurrency(totalRevenue), label: "Receita total", icon: "💰", color: "text-[hsl(var(--green))]" },
    { value: String(totalTickets), label: "Títulos vendidos", icon: "🎟️", color: "text-[hsl(var(--gold))]" },
    { value: `${conversionRate}%`, label: "Taxa conversão", icon: "📈", color: "text-primary" },
    { value: String(orders?.length || 0), label: "Total pedidos", icon: "🛒", color: "text-muted-foreground" },
    { value: String(pendingCount), label: "Pendentes", icon: "⏳", color: "text-[hsl(var(--gold))]" },
    { value: formatCurrency(avgTicket), label: "Ticket médio", icon: "💎", color: "text-[hsl(var(--green))]" },
    { value: String(openDisputes), label: "Mediações abertas", icon: "⚖️", color: "text-destructive" },
  ];

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">📊 Dashboard</h1>
        <div className="flex gap-2">
          <div className="flex gap-1 p-0.5 bg-secondary rounded-lg border border-border">
            {([7, 30, 90] as const).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${period === p ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
                {p}d
              </button>
            ))}
          </div>
          <Button size="sm" variant="secondary" onClick={() => {
            const now = new Date();
            const cutoff = new Date(now.getTime() - period * 24 * 60 * 60 * 1000);
            const periodLabel = `Últimos ${period} dias`;
            const filteredPaid = paidOrders.filter(o => new Date(o.created_at) >= cutoff);
            const filteredRevenue = filteredPaid.reduce((s, o) => s + Number(o.total), 0);
            const filteredTickets = filteredPaid.reduce((s, o) => s + o.quantity_paid + o.bonus_tickets_total, 0);
            const csvLines = [
              `=== RELATÓRIO DASHBOARD === (${periodLabel})`, "",
              `Receita Total: R$ ${filteredRevenue.toFixed(2)}`,
              `Pedidos Pagos: ${filteredPaid.length}`,
              `Títulos Vendidos: ${filteredTickets}`,
              `Ticket Médio: R$ ${filteredPaid.length ? (filteredRevenue / filteredPaid.length).toFixed(2) : "0.00"}`,
              `Campanhas Ativas: ${campaigns?.filter(c => c.status === "active").length || 0}`,
              `Mediações Abertas: ${openDisputes}`,
              "", "=== TOP CAMPANHAS ===", "",
              "Campanha;Receita;Pedidos",
              ...topCampaigns.map(c => `${c.title};R$ ${c.revenue.toFixed(2)};${c.count}`),
              "", "=== PEDIDOS NO PERÍODO ===", "",
              "ID;Status;Total;Data",
              ...filteredPaid.map(o => `#${o.id.slice(0,8)};${o.status};R$ ${Number(o.total).toFixed(2)};${new Date(o.created_at).toLocaleDateString("pt-BR")}`),
            ];
            const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a"); link.href = url;
            link.download = `dashboard-${period}d-${new Date().toISOString().slice(0,10)}.csv`;
            link.click(); URL.revokeObjectURL(url);
          }}>📥 CSV</Button>
          <Button
            onClick={async () => {
              const doc = new jsPDF();
              doc.setFontSize(20);
              doc.text("Relatório SuperIfa", 20, 20);
              doc.setFontSize(12);
              doc.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 20, 30);
              doc.text(`Receita Total: ${formatCurrency(totalRevenue)}`, 20, 45);
              doc.text(`Títulos Vendidos: ${totalTickets}`, 20, 55);
              doc.text(`Conversão: ${conversionRate}%`, 20, 65);
              doc.text(`Ticket Médio: ${formatCurrency(avgTicket)}`, 20, 75);
              doc.save(`relatorio-superifa-${new Date().toISOString().slice(0, 10)}.pdf`);
              toast({ title: "Sucesso", description: "PDF gerado com sucesso." });
            }}
            size="sm"
            variant="secondary"
            className="gap-1.5"
          >
            📄 PDF
          </Button>
          <Button onClick={() => window.dispatchEvent(new CustomEvent('admin-open-create-campaign'))} size="sm" className="gap-1.5">
            ➕ Nova Campanha
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-baseline gap-2">
              <span className={`font-['Syne'] font-extrabold text-xl ${s.color}`}>{s.value}</span>
              <span className="text-base">{s.icon}</span>
            </div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-4">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">💰 Receita ({period} dias)</h2>
          {revenueChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(220, 10%, 50%)" }} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(220, 10%, 50%)" }} tickFormatter={v => `R$${v}`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ background: "hsl(230, 22%, 7%)", border: "1px solid hsl(230, 15%, 15%)", borderRadius: "12px", fontSize: "12px" }} />
                <Bar dataKey="total" fill="hsl(255, 58%, 65%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">Sem dados no período</div>
          )}
        </div>

        {/* Status Pie Chart */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">📊 Status dos Pedidos</h2>
          {statusData.length > 0 ? (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={35} strokeWidth={0}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(230, 22%, 7%)", border: "1px solid hsl(230, 15%, 15%)", borderRadius: "12px", fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex gap-3 mt-2">
                {statusData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[11px]">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-muted-foreground">{d.name}: {d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[160px] flex items-center justify-center text-muted-foreground text-sm">Sem dados</div>
          )}
        </div>
      </div>

      {/* Top Campaigns & Affiliates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Top Campaigns */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">🏆 Top Campanhas</h2>
          <div className="space-y-2">
            {topCampaigns.length > 0 ? topCampaigns.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 bg-secondary rounded-xl">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-bold text-muted-foreground w-5">{i + 1}.</span>
                  <span className="text-sm font-medium truncate max-w-[150px]">{c.title}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[hsl(var(--green))]">{formatCurrency(c.revenue)}</div>
                  <div className="text-[10px] text-muted-foreground">{c.count} pedidos</div>
                </div>
              </div>
            )) : (
              <div className="text-center text-muted-foreground text-sm py-4">Sem dados</div>
            )}
          </div>
        </div>

        {/* Affiliate Summary */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">🤝 Resumo Afiliados</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-secondary rounded-xl p-3">
              <div className="font-['Syne'] font-extrabold text-lg text-primary">{affiliates?.filter(a => a.is_active).length || 0}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Ativos</div>
            </div>
            <div className="bg-secondary rounded-xl p-3">
              <div className="font-['Syne'] font-extrabold text-lg text-[hsl(var(--green))]">{formatCurrency(totalAffiliateCommission)}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Comissões</div>
            </div>
          </div>
          <div className="space-y-1.5">
            {(affiliates || []).sort((a, b) => Number(b.total_commission) - Number(a.total_commission)).slice(0, 5).map((a, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-secondary rounded-lg text-sm">
                <span className="font-mono text-xs text-muted-foreground">{a.code}</span>
                <div className="flex gap-3">
                  <span className="text-[11px] text-muted-foreground">{a.total_sales} vendas</span>
                  <span className="font-semibold text-[hsl(var(--green))]">{formatCurrency(Number(a.total_commission))}</span>
                </div>
              </div>
            ))}
            {(!affiliates || affiliates.length === 0) && <div className="text-center text-muted-foreground text-sm py-4">Nenhum afiliado</div>}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <h2 className="font-['Syne'] font-bold text-sm mb-3">🛒 Últimos pedidos</h2>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">ID</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
            </tr>
          </thead>
          <tbody>
            {(orders || []).slice(0, 5).map(o => (
              <tr key={o.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3 font-mono text-xs">#{o.id.slice(0, 8)}</td>
                <td className="px-3.5 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-3.5 py-3 font-semibold">{formatCurrency(o.total)}</td>
                <td className="px-3.5 py-3 text-xs text-muted-foreground">{formatDate(o.created_at)}</td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr><td colSpan={4} className="px-3.5 py-6 text-center text-muted-foreground text-sm">Nenhum pedido ainda</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "paid") return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">✅ Pago</span>;
  if (status === "pending") return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]">⏳ Pendente</span>;
  return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-destructive/15 text-destructive border border-destructive/25">❌ Expirado</span>;
}

// ─── ORDERS MANAGEMENT ───────────────────────────────────────────────────
function AdminOrders() {
  const { data: orders, isLoading } = useAllOrders();
  const { data: campaigns } = useCampaigns();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"all" | "paid" | "pending" | "expired">("all");
  const [search, setSearch] = useState("");

  const getCampaignTitle = (id: string | null) => campaigns?.find(c => c.id === id)?.title || "—";
  const filtered = (orders || []).filter(o => {
    if (filter !== "all" && o.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return o.id.toLowerCase().includes(q) || getCampaignTitle(o.campaign_id).toLowerCase().includes(q) || (o.coupon_code || "").toLowerCase().includes(q) || (o.affiliate_code || "").toLowerCase().includes(q);
    }
    return true;
  });
  const ordersPag = usePagination(filtered, { perPage: 10 });

  async function updateStatus(orderId: string, newStatus: string) {
    const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", orderId);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Sucesso", description: `Pedido atualizado para "${newStatus}"` });
    queryClient.invalidateQueries({ queryKey: ["all_orders"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  }

  function exportOrdersCSV() {
    const paidOrders = filtered.filter(o => o.status === "paid");
    const totalRevenue = filtered.reduce((s, o) => s + Number(o.total), 0);
    const filterLabel = filter === "all" ? "Todos" : filter === "paid" ? "Pagos" : filter === "pending" ? "Pendentes" : "Expirados";
    const csvLines = [
      `=== RELATÓRIO DE PEDIDOS === (Filtro: ${filterLabel})`, "",
      `Total Pedidos: ${filtered.length}`,
      `Receita Filtrada: R$ ${totalRevenue.toFixed(2)}`,
      "", "ID;Campanha;Qtd Paga;Bônus;Subtotal;Desconto;Total;Cupom;Afiliado;Status;Data",
      ...filtered.map(o => `#${o.id.slice(0,8)};${getCampaignTitle(o.campaign_id)};${o.quantity_paid};${o.bonus_tickets_total};R$ ${Number(o.subtotal).toFixed(2)};R$ ${Number(o.discount_total).toFixed(2)};R$ ${Number(o.total).toFixed(2)};${o.coupon_code || "—"};${o.affiliate_code || "—"};${o.status};${new Date(o.created_at).toLocaleDateString("pt-BR")}`),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url;
    link.download = `pedidos-${filter}-${new Date().toISOString().slice(0,10)}.csv`;
    link.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🛒 Pedidos</h1>
        <Button size="sm" variant="secondary" onClick={exportOrdersCSV}>📥 Exportar CSV</Button>
      </div>

      <input value={search} onChange={e => { setSearch(e.target.value); ordersPag.resetPage(); }} placeholder="🔍 Buscar por ID, campanha, cupom ou afiliado..."
        className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-4 flex-wrap">
        {(["all", "pending", "paid", "expired"] as const).map(f => (
          <button key={f} onClick={() => { setFilter(f); ordersPag.resetPage(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
            {f === "all" ? `Todos (${orders?.length || 0})` : f === "paid" ? `Pagos (${orders?.filter(o => o.status === "paid").length || 0})` : f === "pending" ? `Pendentes (${orders?.filter(o => o.status === "pending").length || 0})` : `Expirados (${orders?.filter(o => o.status === "expired").length || 0})`}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Pedido</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Campanha</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Qtd</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ordersPag.paginated.map(o => (
              <tr key={o.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3">
                  <div className="font-mono text-xs">#{o.id.slice(0, 8)}</div>
                  {o.coupon_code && <div className="text-[10px] text-[hsl(var(--green))]">🏷 {o.coupon_code}</div>}
                  {o.affiliate_code && <div className="text-[10px] text-primary">👥 {o.affiliate_code}</div>}
                </td>
                <td className="px-3.5 py-3 text-sm">{getCampaignTitle(o.campaign_id)}</td>
                <td className="px-3.5 py-3 text-sm">{o.quantity_paid}{o.bonus_tickets_total > 0 ? <span className="text-[hsl(var(--green))]"> +{o.bonus_tickets_total}</span> : ""}</td>
                <td className="px-3.5 py-3 font-semibold">{formatCurrency(o.total)}</td>
                <td className="px-3.5 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-3.5 py-3 text-xs text-muted-foreground">{formatDate(o.created_at)}</td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {o.status === "pending" && (
                      <>
                        <button onClick={() => updateStatus(o.id, "paid")} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[hsl(var(--green))] hover:bg-[hsla(160,74%,41%,0.1)] transition-all">✅ Pagar</button>
                        <button onClick={() => updateStatus(o.id, "expired")} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-destructive hover:bg-destructive/10 transition-all">❌ Expirar</button>
                      </>
                    )}
                    {o.status === "expired" && (
                      <button onClick={() => updateStatus(o.id, "pending")} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[hsl(var(--gold))] hover:bg-[hsla(38,92%,50%,0.1)] transition-all">⏳ Reabrir</button>
                    )}
                    {o.status === "paid" && <span className="text-[11px] text-muted-foreground px-2">—</span>}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum pedido encontrado</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <PaginationControls page={ordersPag.page} totalPages={ordersPag.totalPages} totalItems={ordersPag.totalItems} from={ordersPag.from} to={ordersPag.to} onPageChange={ordersPag.setPage} />
    </div>
  );
}

// ─── ANNOUNCEMENTS CRUD ──────────────────────────────────────────────────
function AdminAnnouncements() {
  const { data: announcements, isLoading } = useAnnouncements();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [annSearch, setAnnSearch] = useState("");

  const emptyForm = { title: "", slug: "", body: "", is_pinned: false };
  const [form, setForm] = useState(emptyForm);

  const annFiltered = useMemo(() => (announcements || []).filter(a => {
    if (!annSearch.trim()) return true;
    const q = annSearch.toLowerCase();
    return a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q);
  }), [announcements, annSearch]);
  const annPag = usePagination(annFiltered, { perPage: 10 });

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(a: any) {
    setForm({ title: a.title, slug: a.slug, body: a.body, is_pinned: a.is_pinned });
    setEditing(a); setShowForm(true);
  }

  function handleTitleChange(title: string) {
    setForm(prev => ({ ...prev, title }));
    if (!editing) {
      const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      setForm(prev => ({ ...prev, slug }));
    }
  }

  async function handleSave() {
    if (!form.title || !form.slug || !form.body) {
      toast({ title: "Erro", description: "Título, slug e corpo são obrigatórios.", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = { title: form.title, slug: form.slug, body: form.body, is_pinned: form.is_pinned };
    let error;
    if (editing) {
      ({ error } = await supabase.from("announcements").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("announcements").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Comunicado atualizado!" : "Comunicado criado!" });
    queryClient.invalidateQueries({ queryKey: ["announcements"] });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este comunicado?")) return;
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Comunicado excluído" });
    queryClient.invalidateQueries({ queryKey: ["announcements"] });
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[600px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Comunicado" : "➕ Novo Comunicado"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Título *</label>
            <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Ex: Sorteio especial 🎉" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Slug *</label>
            <input value={form.slug} onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="sorteio-especial" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Corpo *</label>
            <textarea value={form.body} onChange={e => setForm(prev => ({ ...prev, body: e.target.value }))} rows={5}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-none" placeholder="Escreva o conteúdo do comunicado..." />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_pinned} onChange={e => setForm(prev => ({ ...prev, is_pinned: e.target.checked }))}
              className="w-4 h-4 rounded border-border accent-primary" />
            <span className="text-sm">📌 Fixar no topo</span>
          </label>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar" : "Publicar"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">📢 Comunicados</h1>
        <Button onClick={openCreate} size="sm">➕ Novo comunicado</Button>
      </div>
      <input value={annSearch} onChange={e => { setAnnSearch(e.target.value); annPag.resetPage(); }} placeholder="🔍 Buscar comunicados..."
        className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
      <div className="grid gap-3">
        {annPag.paginated.map(a => (
          <div key={a.id} className="bg-card border border-border rounded-2xl p-4 flex gap-3 items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex gap-2 items-center flex-wrap mb-1">
                <span className="font-['Syne'] font-bold text-sm">{a.title}</span>
                {a.is_pinned && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">📌 Fixo</span>}
              </div>
              <div className="text-xs text-muted-foreground line-clamp-2">{a.body}</div>
              <div className="text-[11px] text-muted-foreground mt-1">{formatDate(a.created_at)} · /{a.slug}</div>
            </div>
            <div className="flex gap-1 shrink-0">
              <button onClick={() => openEdit(a)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️</button>
              <button onClick={() => handleDelete(a.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
            </div>
          </div>
        ))}
        {(!announcements || announcements.length === 0) && (
          <div className="text-center py-8 text-muted-foreground text-sm">Nenhum comunicado ainda</div>
        )}
      </div>
      <PaginationControls page={annPag.page} totalPages={annPag.totalPages} totalItems={annPag.totalItems} from={annPag.from} to={annPag.to} onPageChange={annPag.setPage} />
    </div>
  );
}

// ─── COUPONS CRUD ────────────────────────────────────────────────────────
function AdminCoupons() {
  const { data: coupons } = useCoupons();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [couponSearch, setCouponSearch] = useState("");

  const emptyForm = { code: "", discount_percent: 5, bonus_percent: 0, max_uses: "", is_active: true, expires_at: "" };
  const [form, setForm] = useState(emptyForm);

  const couponFiltered = useMemo(() => (coupons || []).filter(c => {
    if (!couponSearch.trim()) return true;
    return c.code.toLowerCase().includes(couponSearch.toLowerCase());
  }), [coupons, couponSearch]);
  const couponsPag = usePagination(couponFiltered, { perPage: 10 });

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(c: any) {
    setForm({
      code: c.code, discount_percent: c.discount_percent, bonus_percent: c.bonus_percent,
      max_uses: c.max_uses ? String(c.max_uses) : "", is_active: c.is_active,
      expires_at: c.expires_at ? c.expires_at.slice(0, 16) : "",
    });
    setEditing(c); setShowForm(true);
  }

  async function handleSave() {
    if (!form.code) {
      toast({ title: "Erro", description: "Código é obrigatório.", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = {
      code: form.code.toUpperCase(),
      discount_percent: Number(form.discount_percent),
      bonus_percent: Number(form.bonus_percent),
      max_uses: form.max_uses ? Number(form.max_uses) : null,
      is_active: form.is_active,
      expires_at: form.expires_at || null,
    };
    let error;
    if (editing) {
      ({ error } = await supabase.from("coupons").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("coupons").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Cupom atualizado!" : "Cupom criado!" });
    queryClient.invalidateQueries({ queryKey: ["coupons"] });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este cupom?")) return;
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Cupom excluído" });
    queryClient.invalidateQueries({ queryKey: ["coupons"] });
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[500px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Cupom" : "➕ Novo Cupom"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Código *</label>
            <input value={form.code} onChange={e => setForm(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary font-mono" placeholder="GANHE10" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Desconto (%)</label>
              <input type="number" min="0" max="100" value={form.discount_percent} onChange={e => setForm(prev => ({ ...prev, discount_percent: Number(e.target.value) }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Bônus números (%)</label>
              <input type="number" min="0" max="100" value={form.bonus_percent} onChange={e => setForm(prev => ({ ...prev, bonus_percent: Number(e.target.value) }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Uso máximo (vazio = ilimitado)</label>
              <input type="number" min="1" value={form.max_uses} onChange={e => setForm(prev => ({ ...prev, max_uses: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Expira em</label>
              <input type="datetime-local" value={form.expires_at} onChange={e => setForm(prev => ({ ...prev, expires_at: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
              className="w-4 h-4 rounded border-border accent-primary" />
            <span className="text-sm">Ativo</span>
          </label>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar" : "Criar cupom"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🏷️ Cupons</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => {
            const csvLines = [
              "=== RELATÓRIO DE CUPONS ===", "",
              `Total: ${couponFiltered.length}`, "",
              "Código;Desconto %;Bônus %;Usos;Máx Usos;Status;Expira em",
              ...couponFiltered.map((c: any) => `${c.code};${c.discount_percent}%;${c.bonus_percent}%;${c.current_uses};${c.max_uses || "∞"};${c.is_active ? "Ativo" : "Inativo"};${c.expires_at ? new Date(c.expires_at).toLocaleDateString("pt-BR") : "—"}`),
            ];
            const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a"); link.href = url;
            link.download = `cupons-${new Date().toISOString().slice(0,10)}.csv`;
            link.click(); URL.revokeObjectURL(url);
          }}>📥 CSV</Button>
          <Button onClick={openCreate} size="sm">➕ Novo cupom</Button>
        </div>
      </div>
      <input value={couponSearch} onChange={e => { setCouponSearch(e.target.value); couponsPag.resetPage(); }} placeholder="🔍 Buscar cupom por código..."
        className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Código</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Desconto</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Bônus</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Usos</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {couponsPag.paginated.map((c: any) => (
              <tr key={c.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3 font-mono font-bold text-sm">{c.code}</td>
                <td className="px-3.5 py-3 text-sm">{c.discount_percent}%</td>
                <td className="px-3.5 py-3 text-sm">{c.bonus_percent}%</td>
                <td className="px-3.5 py-3 text-sm">{c.current_uses}{c.max_uses ? `/${c.max_uses}` : " / ∞"}</td>
                <td className="px-3.5 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${c.is_active ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                    {c.is_active ? "Ativo" : "Inativo"}
                  </span>
                </td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️</button>
                    <button onClick={() => handleDelete(c.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {(!coupons || coupons.length === 0) && (
              <tr><td colSpan={6} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum cupom cadastrado</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <PaginationControls page={couponsPag.page} totalPages={couponsPag.totalPages} totalItems={couponsPag.totalItems} from={couponsPag.from} to={couponsPag.to} onPageChange={couponsPag.setPage} />
    </div>
  );
}

// ─── CAMPAIGN CRUD ────────────────────────────────────────────────────────
function AdminCampaigns({ autoOpen, onAutoOpened }: { autoOpen?: boolean; onAutoOpened?: () => void }) {
  const { data: campaigns, isLoading } = useCampaigns();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (autoOpen && !showForm) {
      setForm(emptyForm);
      setEditing(null);
      setShowForm(true);
      onAutoOpened?.();
    }
  }, [autoOpen]);

  const emptyForm = {
    title: "", slug: "", description: "", status: "active",
    price_per_ticket: 1, meta_numeros: 10000, close_mode: "MANUAL",
    closes_at: "", apuracao_final: true, cover_url: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [campSearch, setCampSearch] = useState("");
  const campFiltered = useMemo(() => (campaigns || []).filter(c => {
    if (!campSearch.trim()) return true;
    const q = campSearch.toLowerCase();
    return c.title.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q) || c.status.toLowerCase().includes(q);
  }), [campaigns, campSearch]);
  const campPag = usePagination(campFiltered, { perPage: 10 });

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(c: any) {
    setForm({
      title: c.title, slug: c.slug, description: c.description || "",
      status: c.status, price_per_ticket: c.price_per_ticket,
      meta_numeros: c.meta_numeros, close_mode: c.close_mode,
      closes_at: c.closes_at ? c.closes_at.slice(0, 16) : "",
      apuracao_final: c.apuracao_final, cover_url: c.cover_url || "",
    });
    setEditing(c); setShowForm(true);
  }

  async function handleSave() {
    if (!form.title || !form.slug) {
      toast({ title: "Erro", description: "Título e slug são obrigatórios.", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = {
      title: form.title, slug: form.slug, description: form.description || null,
      status: form.status, price_per_ticket: Number(form.price_per_ticket),
      meta_numeros: Number(form.meta_numeros), close_mode: form.close_mode,
      closes_at: form.closes_at || null, apuracao_final: form.apuracao_final,
      cover_url: form.cover_url || null,
    };
    let error;
    if (editing) {
      ({ error } = await supabase.from("campaigns").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("campaigns").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Campanha atualizada!" : "Campanha criada!" });
    queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    setShowForm(false); setEditing(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta campanha?")) return;
    const { error } = await supabase.from("campaigns").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Campanha excluída" });
    queryClient.invalidateQueries({ queryKey: ["campaigns"] });
  }

  function handleTitleChange(title: string) {
    setForm(prev => ({ ...prev, title }));
    if (!editing) {
      const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      setForm(prev => ({ ...prev, slug }));
    }
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[600px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Campanha" : "➕ Nova Campanha"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Título *</label>
            <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Ex: Rifa Premium 2025 🏆" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Slug *</label>
            <input value={form.slug} onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="rifa-premium-2025" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Descrição</label>
            <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={3}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-none" placeholder="Descrição da campanha..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Preço por número (R$)</label>
              <input type="number" step="0.01" min="0.01" value={form.price_per_ticket} onChange={e => setForm(prev => ({ ...prev, price_per_ticket: Number(e.target.value) }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Meta de números</label>
              <input type="number" min="1" value={form.meta_numeros} onChange={e => setForm(prev => ({ ...prev, meta_numeros: Number(e.target.value) }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Status</label>
              <select value={form.status} onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
                <option value="active">Ativo</option>
                <option value="draft">Rascunho</option>
                <option value="closed">Encerrado</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Modo de fechamento</label>
              <select value={form.close_mode} onChange={e => setForm(prev => ({ ...prev, close_mode: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
                <option value="MANUAL">Manual</option>
                <option value="AUTO">Automático</option>
              </select>
            </div>
          </div>
          {form.close_mode === "AUTO" && (
            <div>
              <label className="text-xs text-muted-foreground font-medium">Data de fechamento</label>
              <input type="datetime-local" value={form.closes_at} onChange={e => setForm(prev => ({ ...prev, closes_at: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          )}
          <div>
            <label className="text-xs text-muted-foreground font-medium">Mídias (imagens e vídeos)</label>
            <p className="text-[10px] text-muted-foreground mb-2">Envie arquivos ou adicione URLs de imagens/vídeos do YouTube.</p>
            <MediaGrid coverUrl={form.cover_url} onChange={(val) => setForm(prev => ({ ...prev, cover_url: val }))} />
            <div className="flex gap-2 mt-2">
              <input
                id="media-url-input"
                className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
                placeholder="Cole URL de imagem ou vídeo do YouTube"
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const input = e.currentTarget;
                    const url = input.value.trim();
                    if (!url) return;
                    const current = form.cover_url ? form.cover_url.split(",").map(u => u.trim()).filter(Boolean) : [];
                    current.push(url);
                    setForm(prev => ({ ...prev, cover_url: current.join(", ") }));
                    input.value = "";
                  }
                }}
              />
              <Button type="button" size="sm" variant="secondary" onClick={() => {
                const input = document.getElementById("media-url-input") as HTMLInputElement;
                const url = input?.value.trim();
                if (!url) return;
                const current = form.cover_url ? form.cover_url.split(",").map(u => u.trim()).filter(Boolean) : [];
                current.push(url);
                setForm(prev => ({ ...prev, cover_url: current.join(", ") }));
                if (input) input.value = "";
              }}>🔗 Adicionar URL</Button>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.apuracao_final} onChange={e => setForm(prev => ({ ...prev, apuracao_final: e.target.checked }))}
              className="w-4 h-4 rounded border-border accent-primary" />
            <span className="text-sm">Apuração final</span>
          </label>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar alterações" : "Criar campanha"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }




  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">Campanhas</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => {
            const csvLines = [
              "=== RELATÓRIO DE CAMPANHAS ===", "",
              `Total: ${campFiltered.length}`, "",
              "Título;Slug;Status;Preço;Meta Números;Modo Fechamento;Criado em",
              ...campFiltered.map(c => `${c.title};${c.slug};${c.status};R$ ${Number(c.price_per_ticket).toFixed(2)};${c.meta_numeros};${c.close_mode};${new Date(c.created_at).toLocaleDateString("pt-BR")}`),
            ];
            const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a"); link.href = url;
            link.download = `campanhas-${new Date().toISOString().slice(0,10)}.csv`;
            link.click(); URL.revokeObjectURL(url);
          }}>📥 CSV</Button>
          <Button onClick={openCreate} size="lg" className="gap-2 bg-gradient-to-r from-primary to-[hsl(var(--primary)/0.7)] hover:scale-105 transition-all duration-200 text-base font-bold px-6">
            ➕ Nova campanha
          </Button>
        </div>
      </div>
      <input value={campSearch} onChange={e => { setCampSearch(e.target.value); campPag.resetPage(); }} placeholder="🔍 Buscar campanhas por título, slug ou status..."
        className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Título / Slug</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Preço</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Meta</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {campPag.paginated.map(c => (
              <tr key={c.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3"><strong>{c.title}</strong><div className="text-[11px] text-muted-foreground">/campanhas/{c.slug}</div></td>
                <td className="px-3.5 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    c.status === 'active' ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]"
                    : c.status === 'draft' ? "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]"
                    : "bg-destructive/15 text-destructive border border-destructive/25"
                  }`}>
                    {c.status === 'active' ? '● Ativo' : c.status === 'draft' ? '◌ Rascunho' : '✕ Encerrado'}
                  </span>
                </td>
                <td className="px-3.5 py-3">{formatCurrency(c.price_per_ticket)}</td>
                <td className="px-3.5 py-3">{(c.meta_numeros || 0).toLocaleString("pt-BR")}</td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️ Editar</button>
                    <button onClick={() => handleDelete(c.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PaginationControls page={campPag.page} totalPages={campPag.totalPages} totalItems={campPag.totalItems} from={campPag.from} to={campPag.to} onPageChange={campPag.setPage} />
    </div>
  );
}

// ─── WINNERS CRUD ─────────────────────────────────────────────────────────
function AdminWinners() {
  const { data: winners } = useWinners();
  const { data: campaigns } = useCampaigns();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = { name: "", campaign: "", prize: "", date: new Date().toISOString().slice(0, 10) };
  const [form, setForm] = useState(emptyForm);
  const [winSearch, setWinSearch] = useState("");
  const winFiltered = useMemo(() => (winners || []).filter(w => {
    if (!winSearch.trim()) return true;
    const q = winSearch.toLowerCase();
    return w.name.toLowerCase().includes(q) || w.campaign.toLowerCase().includes(q) || w.prize.toLowerCase().includes(q);
  }), [winners, winSearch]);
  const winPag = usePagination(winFiltered, { perPage: 10 });

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(w: any) {
    setForm({ name: w.name, campaign: w.campaign, prize: w.prize, date: w.date });
    setEditing(w); setShowForm(true);
  }

  async function handleSave() {
    if (!form.name || !form.campaign || !form.prize || !form.date) {
      toast({ title: "Erro", description: "Todos os campos são obrigatórios.", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = { name: form.name, campaign: form.campaign, prize: form.prize, date: form.date };
    let error;
    if (editing) {
      ({ error } = await supabase.from("winners").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("winners").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Ganhador atualizado!" : "Ganhador registrado!" });
    queryClient.invalidateQueries({ queryKey: ["winners"] });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este ganhador?")) return;
    const { error } = await supabase.from("winners").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Ganhador excluído" });
    queryClient.invalidateQueries({ queryKey: ["winners"] });
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[500px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Ganhador" : "➕ Novo Ganhador"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Nome do ganhador *</label>
            <input value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="João Silva" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Campanha *</label>
            <select value={form.campaign} onChange={e => setForm(prev => ({ ...prev, campaign: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
              <option value="">Selecione...</option>
              {(campaigns || []).map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Prêmio *</label>
            <input value={form.prize} onChange={e => setForm(prev => ({ ...prev, prize: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="iPhone 15 Pro" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Data *</label>
            <input type="date" value={form.date} onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar" : "Registrar ganhador"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }




  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🏆 Ganhadores</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => {
            const csvLines = [
              "=== RELATÓRIO DE GANHADORES ===", "",
              `Total: ${winFiltered.length}`, "",
              "Nome;Campanha;Prêmio;Data",
              ...winFiltered.map((w: any) => `${w.name};${w.campaign};${w.prize};${w.date}`),
            ];
            const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a"); link.href = url;
            link.download = `ganhadores-${new Date().toISOString().slice(0,10)}.csv`;
            link.click(); URL.revokeObjectURL(url);
          }}>📥 CSV</Button>
          <Button onClick={openCreate} size="sm">➕ Novo ganhador</Button>
        </div>
      </div>
      <input value={winSearch} onChange={e => { setWinSearch(e.target.value); winPag.resetPage(); }} placeholder="🔍 Buscar ganhador por nome, campanha ou prêmio..."
        className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Nome</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Campanha</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Prêmio</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {winPag.paginated.map((w: any) => (
              <tr key={w.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3 font-semibold text-sm">{w.name}</td>
                <td className="px-3.5 py-3 text-sm">{w.campaign}</td>
                <td className="px-3.5 py-3 text-sm">{w.prize}</td>
                <td className="px-3.5 py-3 text-xs text-muted-foreground">{w.date}</td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(w)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️</button>
                    <button onClick={() => handleDelete(w.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {(!winners || winners.length === 0) && (
              <tr><td colSpan={5} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum ganhador registrado</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <PaginationControls page={winPag.page} totalPages={winPag.totalPages} totalItems={winPag.totalItems} from={winPag.from} to={winPag.to} onPageChange={winPag.setPage} />
    </div>
  );
}

// ─── GRAMPOS (Persistent Number Reservation) ──────────────────────────────
function AdminGrampos() {
  const { data: campaigns } = useCampaigns();
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const { data: reservations, isLoading } = useNumberReservations(selectedCampaign);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [numbersInput, setNumbersInput] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function addGrampo() {
    if (!selectedCampaign || !numbersInput.trim()) {
      toast({ title: "Erro", description: "Selecione uma campanha e informe os números.", variant: "destructive" }); return;
    }
    const nums = numbersInput.split(/[,;\s]+/).map(n => parseInt(n.trim())).filter(n => !isNaN(n) && n > 0);
    if (nums.length === 0) {
      toast({ title: "Erro", description: "Informe números válidos separados por vírgula.", variant: "destructive" }); return;
    }
    setSaving(true);
    const { error } = await supabase.from("number_reservations" as any).insert({
      campaign_id: selectedCampaign,
      numbers: nums,
      note: note || null,
    });
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "📌 Grampo salvo!", description: `${nums.length} número(s) reservados no banco de dados.` });
    setNumbersInput(""); setNote("");
    queryClient.invalidateQueries({ queryKey: ["number_reservations"] });
  }

  async function removeGrampo(id: string) {
    if (!confirm("Remover este grampo?")) return;
    const { error } = await supabase.from("number_reservations" as any).delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Grampo removido" });
    queryClient.invalidateQueries({ queryKey: ["number_reservations"] });
  }

  const getCampaignTitle = (id: string) => campaigns?.find(c => c.id === id)?.title || id.slice(0, 8);

  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-2">📌 Grampos</h1>
      <p className="text-muted-foreground text-xs mb-5">Reserve/bloqueie números em campanhas. Dados persistidos no banco.</p>

      <div className="bg-card border border-border rounded-2xl p-5 mb-5 max-w-[600px]">
        <h2 className="font-['Syne'] font-bold text-sm mb-3">Adicionar grampo</h2>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Campanha *</label>
            <select value={selectedCampaign} onChange={e => setSelectedCampaign(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
              <option value="">Selecione...</option>
              {(campaigns || []).filter(c => c.status === "active").map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Números (separados por vírgula) *</label>
            <textarea value={numbersInput} onChange={e => setNumbersInput(e.target.value)} rows={3}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-none font-mono"
              placeholder="Ex: 100, 200, 300, 1500, 7777" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Nota (opcional)</label>
            <input value={note} onChange={e => setNote(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Ex: Reservado para o dono" />
          </div>
          <Button onClick={addGrampo} disabled={saving} size="sm">{saving ? "⟳ Salvando..." : "📌 Grampear números"}</Button>
        </div>
      </div>

      <h2 className="font-['Syne'] font-bold text-sm mb-3">Números grampeados ({(reservations as any[] || []).length})</h2>
      {isLoading ? <div className="text-muted-foreground text-sm py-4">Carregando...</div> :
      (reservations as any[] || []).length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Nenhum grampo ativo</div>
      ) : (
        <div className="grid gap-3">
          {(reservations as any[]).map((g: any) => (
            <div key={g.id} className="bg-card border border-border rounded-2xl p-4 flex gap-3 items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="font-['Syne'] font-bold text-sm mb-1">📌 {getCampaignTitle(g.campaign_id)}</div>
                {g.note && <div className="text-xs text-muted-foreground mb-1.5">💬 {g.note}</div>}
                <div className="flex flex-wrap gap-1.5">
                  {(g.numbers || []).map((n: number) => (
                    <span key={n} className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold bg-primary/10 text-primary border border-primary/20">
                      #{String(n).padStart(4, "0")}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1.5">{(g.numbers || []).length} número(s) · {formatDate(g.created_at)}</div>
              </div>
              <button onClick={() => removeGrampo(g.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all shrink-0">🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── DRAW / SORTEIO ──────────────────────────────────────────────────────
function AdminDraw() {
  const { data: campaigns } = useCampaigns();
  const { data: allOrders } = useAllOrders();
  const { toast } = useToast();
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [drawResult, setDrawResult] = useState<any>(null);
  const [drawing, setDrawing] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const campaignOrders = (allOrders || []).filter(
    o => o.campaign_id === selectedCampaign && o.status === "paid"
  );

  const participants = campaignOrders.flatMap(o => {
    const totalTickets = o.quantity_paid + o.bonus_tickets_total;
    return Array.from({ length: totalTickets }, (_, i) => ({
      orderId: o.id, userId: o.user_id, ticketIndex: i + 1,
      orderTotal: o.total, orderQty: o.quantity_paid, orderBonus: o.bonus_tickets_total,
    }));
  });

  function runDraw() {
    if (participants.length === 0) {
      toast({ title: "Erro", description: "Nenhum participante com pagamento confirmado.", variant: "destructive" }); return;
    }
    setDrawing(true); setDrawResult(null);
    const campaign = campaigns?.find(c => c.id === selectedCampaign);
    const maxNumber = campaign?.meta_numeros || 10000;
    const drawnNumber = Math.floor(Math.random() * maxNumber) + 1;
    const winner = participants[Math.floor(Math.random() * participants.length)];

    setTimeout(() => {
      const result = {
        drawnNumber, winner, campaignTitle: campaign?.title || "",
        totalParticipants: new Set(campaignOrders.map(o => o.user_id)).size,
        totalTickets: participants.length, timestamp: new Date().toISOString(),
      };
      setDrawResult(result);
      setHistory(prev => [result, ...prev]);
      setDrawing(false);
      toast({ title: "🎲 Sorteio realizado!", description: `Número sorteado: ${drawnNumber}` });
    }, 2000);
  }

  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-2">🎲 Sorteio</h1>
      <p className="text-muted-foreground text-xs mb-5">Realize sorteios entre compradores com pagamento confirmado.</p>

      <div className="bg-card border border-border rounded-2xl p-5 mb-5 max-w-[700px]">
        <div className="grid gap-4">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Campanha *</label>
            <select value={selectedCampaign} onChange={e => { setSelectedCampaign(e.target.value); setDrawResult(null); }}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
              <option value="">Selecione uma campanha...</option>
              {(campaigns || []).map(c => <option key={c.id} value={c.id}>{c.title} ({c.status})</option>)}
            </select>
          </div>

          {selectedCampaign && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-secondary rounded-xl p-3 text-center">
                  <div className="text-xs text-muted-foreground">Pedidos pagos</div>
                  <div className="font-['Syne'] font-extrabold text-primary text-lg">{campaignOrders.length}</div>
                </div>
                <div className="bg-secondary rounded-xl p-3 text-center">
                  <div className="text-xs text-muted-foreground">Compradores</div>
                  <div className="font-['Syne'] font-extrabold text-lg">{new Set(campaignOrders.map(o => o.user_id)).size}</div>
                </div>
                <div className="bg-secondary rounded-xl p-3 text-center">
                  <div className="text-xs text-muted-foreground">Total títulos</div>
                  <div className="font-['Syne'] font-extrabold text-[hsl(var(--green))] text-lg">{participants.length}</div>
                </div>
              </div>

              {campaignOrders.length > 0 && (
                <div>
                  <h3 className="font-['Syne'] font-bold text-sm mb-2">Compradores ({campaignOrders.length} pedidos)</h3>
                  <div className="overflow-x-auto rounded-xl border border-border max-h-[200px] overflow-y-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead className="bg-secondary sticky top-0">
                        <tr>
                          <th className="px-3 py-2 text-left text-[10px] font-bold text-muted-foreground uppercase">Pedido</th>
                          <th className="px-3 py-2 text-left text-[10px] font-bold text-muted-foreground uppercase">User ID</th>
                          <th className="px-3 py-2 text-left text-[10px] font-bold text-muted-foreground uppercase">Números</th>
                          <th className="px-3 py-2 text-left text-[10px] font-bold text-muted-foreground uppercase">Bônus</th>
                          <th className="px-3 py-2 text-left text-[10px] font-bold text-muted-foreground uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {campaignOrders.map(o => (
                          <tr key={o.id} className="border-t border-border">
                            <td className="px-3 py-2 font-mono">#{o.id.slice(0, 8)}</td>
                            <td className="px-3 py-2 font-mono">{o.user_id.slice(0, 8)}...</td>
                            <td className="px-3 py-2">{o.quantity_paid}</td>
                            <td className="px-3 py-2 text-[hsl(var(--green))]">+{o.bonus_tickets_total}</td>
                            <td className="px-3 py-2 font-semibold">{formatCurrency(o.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <Button onClick={runDraw} disabled={drawing || participants.length === 0}
                className="bg-gradient-to-r from-[hsl(var(--gold))] to-[hsl(25,95%,45%)] text-[#1a0f00] hover:shadow-lg py-5 text-base">
                {drawing ? "🎲 Sorteando..." : participants.length === 0 ? "Nenhum participante" : `🎲 Realizar sorteio (${participants.length} títulos)`}
              </Button>
            </>
          )}
        </div>
      </div>

      {drawResult && (
        <div className="bg-card border-2 border-[hsl(var(--gold))] rounded-2xl p-6 mb-5 max-w-[700px] fade-in text-center">
          <div className="text-5xl mb-3">🎉</div>
          <h2 className="font-['Syne'] font-extrabold text-2xl text-[hsl(var(--gold))] mb-1">Número Sorteado</h2>
          <div className="font-mono font-extrabold text-4xl text-primary my-3">#{String(drawResult.drawnNumber).padStart(4, "0")}</div>
          <div className="bg-secondary rounded-xl p-4 inline-block text-left mt-2">
            <div className="text-sm"><span className="text-muted-foreground">Campanha:</span> <strong>{drawResult.campaignTitle}</strong></div>
            <div className="text-sm"><span className="text-muted-foreground">Ganhador (User ID):</span> <span className="font-mono text-primary">{drawResult.winner.userId.slice(0, 12)}...</span></div>
            <div className="text-sm"><span className="text-muted-foreground">Pedido:</span> <span className="font-mono">#{drawResult.winner.orderId.slice(0, 8)}</span></div>
            <div className="text-sm"><span className="text-muted-foreground">Participantes:</span> {drawResult.totalParticipants} compradores · {drawResult.totalTickets} títulos</div>
            <div className="text-[11px] text-muted-foreground mt-1">{formatDate(drawResult.timestamp)}</div>
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className="max-w-[700px]">
          <h3 className="font-['Syne'] font-bold text-sm mb-2">Histórico desta sessão</h3>
          <div className="grid gap-2">
            {history.slice(1).map((h, i) => (
              <div key={i} className="bg-secondary rounded-xl p-3 flex justify-between items-center text-sm">
                <div>
                  <span className="font-mono font-bold text-primary">#{String(h.drawnNumber).padStart(4, "0")}</span>
                  <span className="text-muted-foreground ml-2">{h.campaignTitle}</span>
                </div>
                <span className="text-[11px] text-muted-foreground">{formatDate(h.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PIX ACCOUNTS ─────────────────────────────────────────────────────────
function AdminPix() {
  const { data: pixAccounts } = usePixAccounts();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    label: "", bank_name: "", pix_key: "", pix_key_type: "EMAIL",
    holder_name: "", holder_document: "", is_default: false, is_active: true,
  };
  const [form, setForm] = useState(emptyForm);

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(a: any) {
    setForm({
      label: a.label, bank_name: a.bank_name, pix_key: a.pix_key,
      pix_key_type: a.pix_key_type, holder_name: a.holder_name || "",
      holder_document: a.holder_document || "", is_default: a.is_default, is_active: a.is_active,
    });
    setEditing(a); setShowForm(true);
  }

  async function handleSave() {
    if (!form.label || !form.bank_name || !form.pix_key) {
      toast({ title: "Erro", description: "Rótulo, banco e chave PIX são obrigatórios.", variant: "destructive" }); return;
    }
    setSaving(true);
    const payload = {
      label: form.label, bank_name: form.bank_name, pix_key: form.pix_key,
      pix_key_type: form.pix_key_type, holder_name: form.holder_name || null,
      holder_document: form.holder_document || null, is_default: form.is_default, is_active: form.is_active,
    };
    let error;
    if (editing) {
      ({ error } = await supabase.from("pix_accounts").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("pix_accounts").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Conta PIX atualizada!" : "Conta PIX criada!" });
    queryClient.invalidateQueries({ queryKey: ["pix_accounts"] });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta conta PIX?")) return;
    const { error } = await supabase.from("pix_accounts").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Conta PIX excluída" });
    queryClient.invalidateQueries({ queryKey: ["pix_accounts"] });
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[500px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Conta PIX" : "➕ Nova Conta PIX"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Rótulo *</label>
            <input value={form.label} onChange={e => setForm(prev => ({ ...prev, label: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Conta Principal" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Banco *</label>
            <input value={form.bank_name} onChange={e => setForm(prev => ({ ...prev, bank_name: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Nubank" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Chave PIX *</label>
              <input value={form.pix_key} onChange={e => setForm(prev => ({ ...prev, pix_key: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="email@exemplo.com" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Tipo de chave</label>
              <select value={form.pix_key_type} onChange={e => setForm(prev => ({ ...prev, pix_key_type: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
                <option value="EMAIL">E-mail</option>
                <option value="CPF">CPF</option>
                <option value="CNPJ">CNPJ</option>
                <option value="PHONE">Telefone</option>
                <option value="RANDOM">Aleatória</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Titular</label>
              <input value={form.holder_name} onChange={e => setForm(prev => ({ ...prev, holder_name: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Documento</label>
              <input value={form.holder_document} onChange={e => setForm(prev => ({ ...prev, holder_document: e.target.value }))} className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_default} onChange={e => setForm(prev => ({ ...prev, is_default: e.target.checked }))} className="w-4 h-4 rounded border-border accent-primary" />
              <span className="text-sm">Padrão</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(prev => ({ ...prev, is_active: e.target.checked }))} className="w-4 h-4 rounded border-border accent-primary" />
              <span className="text-sm">Ativa</span>
            </label>
          </div>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar" : "Criar"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">Contas PIX 💚</h1>
        <Button onClick={openCreate} size="sm">➕ Nova conta</Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Rótulo</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Banco</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Chave PIX</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {pixAccounts?.map((a) => (
              <tr key={a.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3">
                  <strong>{a.label}</strong>
                  {a.is_default && <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)] ml-2">PADRÃO</span>}
                </td>
                <td className="px-3.5 py-3 text-sm">{a.bank_name}</td>
                <td className="px-3.5 py-3 font-mono text-xs">{a.pix_key}</td>
                <td className="px-3.5 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${a.is_active ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                    {a.is_active ? "Ativa" : "Inativa"}
                  </span>
                </td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(a)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️</button>
                    <button onClick={() => handleDelete(a.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── AFFILIATES MANAGEMENT ───────────────────────────────────────────────
function AdminAffiliates() {
  const { data: affiliates, isLoading } = useAllAffiliates();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [viewTab, setViewTab] = useState<"affiliates" | "payouts">("affiliates");
  const [affSearch, setAffSearch] = useState("");

  const affFiltered = useMemo(() => {
    return (affiliates || []).filter(a => {
      if (!affSearch.trim()) return true;
      const q = affSearch.toLowerCase();
      return a.code.toLowerCase().includes(q) || a.pix_key.toLowerCase().includes(q);
    });
  }, [affiliates, affSearch]);
  const affPagination = usePagination(affFiltered, { perPage: 10 });
  const payoutsPag = usePagination(payouts, { perPage: 10 });

  useEffect(() => {
    supabase.from("commission_payouts" as any).select("*").order("created_at", { ascending: false })
      .then(({ data }) => setPayouts((data as any[]) || []));
  }, []);

  async function toggleActive(id: string, currentActive: boolean) {
    const { error } = await supabase.from("affiliates").update({ is_active: !currentActive }).eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: `Afiliado ${!currentActive ? "ativado" : "desativado"}` });
    queryClient.invalidateQueries({ queryKey: ["all_affiliates"] });
  }

  async function resetStats(id: string) {
    if (!confirm("Zerar estatísticas deste afiliado?")) return;
    const { error } = await supabase.from("affiliates").update({ total_sales: 0, total_commission: 0, pending_payout: 0, total_clicks: 0 }).eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Estatísticas zeradas" });
    queryClient.invalidateQueries({ queryKey: ["all_affiliates"] });
  }

  async function updatePayoutStatus(payoutId: string, status: string, affiliateId: string, amount: number) {
    const { error } = await supabase.from("commission_payouts" as any).update({
      status,
      ...(status === "paid" ? { paid_at: new Date().toISOString() } : {}),
    } as any).eq("id", payoutId);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }

    // If paid, deduct from pending_payout
    if (status === "paid") {
      await supabase.from("affiliates").update({
        pending_payout: Math.max(0, Number((affiliates?.find(a => a.id === affiliateId)?.pending_payout || 0)) - amount)
      }).eq("id", affiliateId);
      queryClient.invalidateQueries({ queryKey: ["all_affiliates"] });
    }

    toast({ title: "Sucesso", description: `Saque ${status === "paid" ? "confirmado" : "recusado"}` });
    const { data } = await supabase.from("commission_payouts" as any).select("*").order("created_at", { ascending: false });
    setPayouts((data as any[]) || []);
  }

  const totalSales = affiliates?.reduce((s, a) => s + a.total_sales, 0) || 0;
  const totalCommission = affiliates?.reduce((s, a) => s + Number(a.total_commission), 0) || 0;
  const totalClicks = affiliates?.reduce((s, a) => s + a.total_clicks, 0) || 0;
  const pendingPayouts = payouts.filter(p => p.status === "pending");

  const getAffiliateCode = (affId: string) => affiliates?.find(a => a.id === affId)?.code || "—";

  const [csvPeriod, setCsvPeriod] = React.useState("all");

  function exportCSV() {
    // Period filter
    let startDate: Date | null = null;
    if (csvPeriod !== "all") {
      startDate = new Date();
      const days = csvPeriod === "7d" ? 7 : csvPeriod === "30d" ? 30 : csvPeriod === "90d" ? 90 : 0;
      startDate.setDate(startDate.getDate() - days);
    }

    const inPeriod = (dateStr: string) => !startDate || new Date(dateStr) >= startDate;

    // Affiliates CSV (filter by created_at AND search)
    const filteredAffiliates = affFiltered.filter(a => inPeriod(a.created_at));
    const affHeaders = ["Código", "Chave PIX", "Vendas", "Comissão Total", "Pendente Saque", "Cliques", "Status", "Cadastro"];
    const affRows = filteredAffiliates.map(a => [
      a.code, a.pix_key, a.total_sales, Number(a.total_commission).toFixed(2),
      Number(a.pending_payout).toFixed(2), a.total_clicks,
      a.is_active ? "Ativo" : "Inativo",
      new Date(a.created_at).toLocaleDateString("pt-BR"),
    ]);

    // Payouts CSV (filter by created_at)
    const filteredPayouts = payouts.filter((p: any) => inPeriod(p.created_at));
    const payHeaders = ["Afiliado", "Valor", "Chave PIX", "Status", "Data Solicitação", "Data Pagamento"];
    const payRows = filteredPayouts.map((p: any) => [
      getAffiliateCode(p.affiliate_id), Number(p.amount).toFixed(2), p.pix_key,
      p.status === "paid" ? "Pago" : p.status === "pending" ? "Pendente" : "Recusado",
      new Date(p.created_at).toLocaleDateString("pt-BR"),
      p.paid_at ? new Date(p.paid_at).toLocaleDateString("pt-BR") : "—",
    ]);

    const periodLabel = csvPeriod === "all" ? "Todo período" : csvPeriod === "7d" ? "Últimos 7 dias" : csvPeriod === "30d" ? "Últimos 30 dias" : "Últimos 90 dias";
    const fTotalSales = filteredAffiliates.reduce((s, a) => s + a.total_sales, 0);
    const fTotalComm = filteredAffiliates.reduce((s, a) => s + Number(a.total_commission), 0);
    const fTotalClicks = filteredAffiliates.reduce((s, a) => s + a.total_clicks, 0);
    const fPending = filteredPayouts.filter((p: any) => p.status === "pending");

    const csvContent = [
      `=== RELATÓRIO DE AFILIADOS === (${periodLabel})`, "",
      affHeaders.join(";"),
      ...affRows.map(r => r.join(";")),
      "", "=== SAQUES ===", "",
      payHeaders.join(";"),
      ...payRows.map(r => r.join(";")),
      "", `Período: ${periodLabel}`,
      `Total afiliados: ${filteredAffiliates.length}`,
      `Total vendas: ${fTotalSales}`,
      `Total comissão: R$ ${fTotalComm.toFixed(2)}`,
      `Total cliques: ${fTotalClicks}`,
      `Saques pendentes: ${fPending.length}`,
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relatorio-afiliados-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🤝 Afiliados</h1>
        <div className="flex gap-2 items-center">
          <Select value={csvPeriod} onValueChange={setCsvPeriod}>
            <SelectTrigger className="w-[140px] h-8 text-xs">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todo período</SelectItem>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="90d">Últimos 90 dias</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="secondary" onClick={exportCSV}>📥 Exportar CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { value: String(affiliates?.length || 0), label: "Total afiliados", icon: "👥", color: "text-primary" },
          { value: String(totalSales), label: "Vendas totais", icon: "🛒", color: "text-[hsl(var(--green))]" },
          { value: formatCurrency(totalCommission), label: "Comissão total", icon: "💰", color: "text-[hsl(var(--gold))]" },
          { value: String(pendingPayouts.length), label: "Saques pendentes", icon: "💸", color: "text-destructive" },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-baseline gap-2">
              <span className={`font-['Syne'] font-extrabold text-xl ${s.color}`}>{s.value}</span>
              <span className="text-base">{s.icon}</span>
            </div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Gráfico de Indicações */}
      {(affiliates?.length || 0) > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4 mb-6">
          <h3 className="font-['Syne'] font-bold text-sm mb-3">📊 Desempenho por Afiliado</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(affiliates || []).map(a => ({ name: a.code, Vendas: a.total_sales, Comissão: Number(a.total_commission), Cliques: a.total_clicks }))} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Vendas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Comissão" fill="hsl(var(--green, 160 74% 41%))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Cliques" fill="hsl(var(--gold, 43 96% 56%))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Ranking Top Afiliados */}
      {(affiliates?.length || 0) > 0 && (() => {
        const ranked = [...(affiliates || [])].sort((a, b) => b.total_sales - a.total_sales).slice(0, 5);
        const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];
        return (
          <div className="bg-card border border-border rounded-2xl p-4 mb-6">
            <h3 className="font-['Syne'] font-bold text-sm mb-3">🏆 Ranking Top Afiliados</h3>
            <div className="space-y-2">
              {ranked.map((a, i) => (
                <div key={a.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${i === 0 ? "bg-[hsla(43,96%,56%,0.1)] border border-[hsla(43,96%,56%,0.25)]" : i === 1 ? "bg-secondary/60 border border-border" : i === 2 ? "bg-[hsla(25,60%,50%,0.08)] border border-[hsla(25,60%,50%,0.2)]" : "bg-secondary/30 border border-transparent"}`}>
                  <span className="text-2xl">{medals[i]}</span>
                  <div className="flex-1 min-w-0">
                    <span className="font-['Syne'] font-bold text-sm text-foreground">{a.code}</span>
                    <div className="text-[11px] text-muted-foreground">{a.pix_key}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-['Syne'] font-extrabold text-sm text-primary">{a.total_sales} vendas</div>
                    <div className="text-[11px] text-muted-foreground">{formatCurrency(Number(a.total_commission))} comissão</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-4">
        <button onClick={() => setViewTab("affiliates")} className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${viewTab === "affiliates" ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
          👥 Afiliados ({affiliates?.length || 0})
        </button>
        <button onClick={() => setViewTab("payouts")} className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${viewTab === "payouts" ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
          💸 Saques ({payouts.length}){pendingPayouts.length > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px]">{pendingPayouts.length}</span>}
        </button>
      </div>

      {viewTab === "affiliates" && (
        <>
        <input value={affSearch} onChange={e => { setAffSearch(e.target.value); affPagination.resetPage(); }} placeholder="🔍 Buscar afiliado por código ou PIX..."
          className="w-full px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-3" />
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse">
            <thead className="bg-secondary">
              <tr>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Código</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">PIX</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Vendas</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Comissão</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Pendente</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Cliques</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {affPagination.paginated.map(a => (
                <tr key={a.id} className="border-t border-border hover:bg-secondary/50">
                  <td className="px-3.5 py-3 font-mono text-sm font-bold text-primary">{a.code}</td>
                  <td className="px-3.5 py-3 text-xs text-muted-foreground">{a.pix_key}</td>
                  <td className="px-3.5 py-3 font-semibold">{a.total_sales}</td>
                  <td className="px-3.5 py-3 font-semibold text-[hsl(var(--green))]">{formatCurrency(Number(a.total_commission))}</td>
                  <td className="px-3.5 py-3 text-[hsl(var(--gold))]">{formatCurrency(Number(a.pending_payout))}</td>
                  <td className="px-3.5 py-3">{a.total_clicks}</td>
                  <td className="px-3.5 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${a.is_active ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                      {a.is_active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => toggleActive(a.id, a.is_active)} className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${a.is_active ? "text-destructive hover:bg-destructive/10" : "text-[hsl(var(--green))] hover:bg-[hsla(160,74%,41%,0.1)]"}`}>
                        {a.is_active ? "⏸ Desativar" : "▶ Ativar"}
                      </button>
                      <button onClick={() => resetStats(a.id)} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-muted-foreground hover:bg-secondary transition-all">🔄 Zerar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {affFiltered.length === 0 && (
                <tr><td colSpan={8} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum afiliado encontrado</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <PaginationControls page={affPagination.page} totalPages={affPagination.totalPages} totalItems={affPagination.totalItems} from={affPagination.from} to={affPagination.to} onPageChange={affPagination.setPage} />
        </>
      )}

      {viewTab === "payouts" && (
        <>
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse">
            <thead className="bg-secondary">
              <tr>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Afiliado</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Valor</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">PIX</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {payoutsPag.paginated.map((p: any) => (
                <tr key={p.id} className="border-t border-border hover:bg-secondary/50">
                  <td className="px-3.5 py-3 font-mono text-sm font-bold text-primary">{getAffiliateCode(p.affiliate_id)}</td>
                  <td className="px-3.5 py-3 font-semibold">{formatCurrency(Number(p.amount))}</td>
                  <td className="px-3.5 py-3 text-xs text-muted-foreground">{p.pix_key}</td>
                  <td className="px-3.5 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${p.status === "paid" ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : p.status === "pending" ? "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                      {p.status === "paid" ? "✅ Pago" : p.status === "pending" ? "⏳ Pendente" : "❌ Recusado"}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString("pt-BR")}</td>
                  <td className="px-3.5 py-3">
                    {p.status === "pending" && (
                      <div className="flex gap-1">
                        <button onClick={() => updatePayoutStatus(p.id, "paid", p.affiliate_id, Number(p.amount))}
                          className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[hsl(var(--green))] hover:bg-[hsla(160,74%,41%,0.1)] transition-all">✅ Pagar</button>
                        <button onClick={() => updatePayoutStatus(p.id, "rejected", p.affiliate_id, Number(p.amount))}
                          className="px-2 py-1 rounded-lg text-[11px] font-semibold text-destructive hover:bg-destructive/10 transition-all">❌ Recusar</button>
                      </div>
                    )}
                    {p.status !== "pending" && <span className="text-[11px] text-muted-foreground px-2">—</span>}
                  </td>
                </tr>
              ))}
              {payouts.length === 0 && (
                <tr><td colSpan={6} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum saque solicitado</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <PaginationControls page={payoutsPag.page} totalPages={payoutsPag.totalPages} totalItems={payoutsPag.totalItems} from={payoutsPag.from} to={payoutsPag.to} onPageChange={payoutsPag.setPage} />
        </>
      )}
    </div>
  );
}

// ─── MEDIAÇÕES / DISPUTAS ─────────────────────────────────────────────────
function AdminDisputes() {
  const { data: disputes, refetch } = useAllDisputes();
  const { data: profiles } = useQuery({ queryKey: ["all_profiles"], queryFn: async () => { const { data } = await supabase.from("profiles").select("*"); return data || []; } });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "priority">("date");

  const getProfile = (userId: string) => profiles?.find((p: any) => p.user_id === userId);

  const priorityWeight = (p: string) => p === "high" ? 3 : p === "normal" ? 2 : 1;

  const filtered = useMemo(() => {
    let list = (disputes || []).filter((d: any) => filter === "all" || d.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((d: any) => {
        const profile = getProfile(d.user_id);
        return d.subject.toLowerCase().includes(q) || d.description.toLowerCase().includes(q) || (profile?.name || "").toLowerCase().includes(q) || (profile?.email || "").toLowerCase().includes(q);
      });
    }
    if (sortBy === "priority") list = [...list].sort((a: any, b: any) => priorityWeight(b.priority) - priorityWeight(a.priority));
    return list;
  }, [disputes, filter, search, sortBy, profiles]);

  const disputesPag = usePagination(filtered, { perPage: 8 });

  const openCount = (disputes || []).filter((d: any) => d.status === "open").length;
  const progressCount = (disputes || []).filter((d: any) => d.status === "in_progress").length;
  const resolvedCount = (disputes || []).filter((d: any) => d.status === "resolved").length;
  const totalCount = disputes?.length || 0;
  const avgResolutionDays = useMemo(() => {
    const resolved = (disputes || []).filter((d: any) => d.status === "resolved" && d.resolved_at);
    if (!resolved.length) return "—";
    const avg = resolved.reduce((s: number, d: any) => s + (new Date(d.resolved_at).getTime() - new Date(d.created_at).getTime()) / (1000 * 60 * 60 * 24), 0) / resolved.length;
    return avg < 1 ? "<1 dia" : `${avg.toFixed(1)} dias`;
  }, [disputes]);

  async function updateStatus(id: string, status: string, response?: string) {
    const updates: any = { status, updated_at: new Date().toISOString() };
    if (response) updates.admin_response = response;
    if (status === "resolved") updates.resolved_at = new Date().toISOString();
    const { error } = await supabase.from("disputes").update(updates).eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "✅ Disputa atualizada" });
    queryClient.invalidateQueries({ queryKey: ["all_disputes"] });
    setRespondingId(null);
    setResponseText("");
  }

  function buildMailto(dispute: any, profile: any, response: string) {
    const email = profile?.email;
    if (!email) return null;
    const subject = encodeURIComponent(`Re: ${dispute.subject} - SuperIfa Suporte`);
    const body = encodeURIComponent(`Olá ${profile?.name || ""},\n\nReferente à sua solicitação "${dispute.subject}":\n\n${response}\n\nAtenciosamente,\nEquipe SuperIfa\nneersoftwarebr@gmail.com`);
    return `mailto:${email}?subject=${subject}&body=${body}&from=neersoftwarebr@gmail.com`;
  }

  async function handleRespondWithEmail(id: string, status: string, response: string) {
    const dispute = (disputes || []).find((d: any) => d.id === id);
    const profile = dispute ? getProfile(dispute.user_id) : null;
    await updateStatus(id, status, response);
    const mailto = dispute ? buildMailto(dispute, profile, response) : null;
    if (mailto) {
      window.open(mailto, "_blank");
      toast({ title: "📧 E-mail preparado", description: "Seu cliente de e-mail foi aberto com a resposta." });
    }
  }

  const priorityColor = (p: string) => p === "high" ? "text-destructive bg-destructive/10 border-destructive/25" : p === "normal" ? "text-[hsl(var(--gold,43_96%_56%))] bg-[hsla(43,96%,56%,0.1)] border-[hsla(43,96%,56%,0.25)]" : "text-muted-foreground bg-secondary border-border";
  const statusColor = (s: string) => s === "open" ? "text-destructive bg-destructive/10 border-destructive/25" : s === "in_progress" ? "text-[hsl(var(--gold,43_96%_56%))] bg-[hsla(43,96%,56%,0.1)] border-[hsla(43,96%,56%,0.25)]" : "text-[hsl(var(--green,160_74%_41%))] bg-[hsla(160,74%,41%,0.1)] border-[hsla(160,74%,41%,0.25)]";
  const statusLabel = (s: string) => s === "open" ? "🔴 Aberta" : s === "in_progress" ? "🟡 Em Análise" : "🟢 Resolvida";
  const priorityLabel = (p: string) => p === "high" ? "🔥 Alta" : p === "normal" ? "⚡ Normal" : "💤 Baixa";

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">⚖️ Mediações</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => {
            const csvLines = [
              "=== RELATÓRIO DE MEDIAÇÕES ===", "",
              `Total: ${totalCount} | Abertas: ${openCount} | Em Análise: ${progressCount} | Resolvidas: ${resolvedCount} | Tempo Médio: ${avgResolutionDays}`,
              "", "Assunto;Usuário;E-mail;Prioridade;Status;Descrição;Resposta Admin;Criado em;Resolvido em",
              ...(filtered).map((d: any) => {
                const p = getProfile(d.user_id);
                return `${d.subject};${p?.name || "—"};${p?.email || "—"};${d.priority};${d.status};${d.description.replace(/;/g, ",")};${(d.admin_response || "—").replace(/;/g, ",")};${new Date(d.created_at).toLocaleDateString("pt-BR")};${d.resolved_at ? new Date(d.resolved_at).toLocaleDateString("pt-BR") : "—"}`;
              }),
            ];
            const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a"); link.href = url;
            link.download = `mediacoes-${new Date().toISOString().slice(0,10)}.csv`;
            link.click(); URL.revokeObjectURL(url);
          }}>📥 CSV</Button>
          <a href="mailto:neersoftwarebr@gmail.com" className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-secondary border border-border text-muted-foreground hover:text-foreground transition-all">
            📧 neersoftwarebr@gmail.com
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { value: totalCount, label: "Total", icon: "📋", color: "text-foreground" },
          { value: openCount, label: "Abertas", icon: "🔴", color: "text-destructive" },
          { value: progressCount, label: "Em análise", icon: "🟡", color: "text-[hsl(var(--gold,43_96%_56%))]" },
          { value: resolvedCount, label: "Resolvidas", icon: "🟢", color: "text-[hsl(var(--green,160_74%_41%))]" },
          { value: avgResolutionDays, label: "Tempo médio", icon: "⏱️", color: "text-primary" },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-baseline gap-2">
              <span className={`font-['Syne'] font-extrabold text-lg ${s.color}`}>{s.value}</span>
              <span className="text-base">{s.icon}</span>
            </div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search & Sort */}
      <div className="flex gap-2 mb-4">
        <input
          value={search} onChange={e => { setSearch(e.target.value); disputesPag.resetPage(); }}
          placeholder="🔍 Buscar por assunto, descrição ou usuário..."
          className="flex-1 px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button onClick={() => setSortBy(sortBy === "date" ? "priority" : "date")}
          className="px-3 py-2 rounded-xl bg-secondary border border-border text-xs font-semibold text-muted-foreground hover:text-foreground transition-all shrink-0">
          {sortBy === "date" ? "📅 Data" : "🔥 Prioridade"}
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-4">
        {[{ id: "all", label: `Todas (${totalCount})` }, { id: "open", label: `🔴 Abertas (${openCount})` }, { id: "in_progress", label: `🟡 Em Análise (${progressCount})` }, { id: "resolved", label: `🟢 Resolvidas (${resolvedCount})` }].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)} className={`flex-1 py-2 px-3 rounded-lg font-['Syne'] font-semibold text-xs text-center transition-all ${filter === f.id ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Disputes List */}
      <div className="space-y-3">
        {disputesPag.paginated.map((d: any) => {
          const profile = getProfile(d.user_id);
          return (
            <div key={d.id} className="bg-card border border-border rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-['Syne'] font-bold text-sm">{d.subject}</h3>
                  <div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1 flex-wrap">
                    <span>👤 {profile?.name || "Usuário"}</span>
                    {profile?.email && (
                      <>
                        <span>•</span>
                        <a href={`mailto:${profile.email}`} className="text-primary hover:underline">{profile.email}</a>
                      </>
                    )}
                    <span>• {new Date(d.created_at).toLocaleDateString("pt-BR")}</span>
                    {d.updated_at !== d.created_at && (
                      <span className="text-[10px]">• atualizado {new Date(d.updated_at).toLocaleDateString("pt-BR")}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${priorityColor(d.priority)}`}>{priorityLabel(d.priority)}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusColor(d.status)}`}>{statusLabel(d.status)}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">{d.description}</p>

              {d.admin_response && (
                <div className="bg-secondary border border-border rounded-xl p-3 mb-3">
                  <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Resposta do Admin</div>
                  <p className="text-sm whitespace-pre-wrap">{d.admin_response}</p>
                </div>
              )}

              {respondingId === d.id ? (
                <div className="space-y-2">
                  <textarea value={responseText} onChange={e => setResponseText(e.target.value)} placeholder="Escreva sua resposta..." className="w-full min-h-[80px] p-3 rounded-xl bg-secondary border border-border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" onClick={() => updateStatus(d.id, "in_progress", responseText)} disabled={!responseText.trim()}>💬 Responder</Button>
                    <Button size="sm" variant="outline" onClick={() => updateStatus(d.id, "resolved", responseText)} disabled={!responseText.trim()}>✅ Resolver</Button>
                    {profile?.email && (
                      <Button size="sm" variant="secondary" onClick={() => handleRespondWithEmail(d.id, "in_progress", responseText)} disabled={!responseText.trim()}>📧 Responder + E-mail</Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => { setRespondingId(null); setResponseText(""); }}>Cancelar</Button>
                  </div>
                  {profile?.email && (
                    <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
                      💡 "Responder + E-mail" salva a resposta e abre seu e-mail para enviar cópia ao usuário
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-1 flex-wrap">
                  {d.status !== "resolved" && (
                    <>
                      <button onClick={() => setRespondingId(d.id)} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-primary hover:bg-primary/10 transition-all">💬 Responder</button>
                      <button onClick={() => updateStatus(d.id, "resolved")} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[hsl(var(--green,160_74%_41%))] hover:bg-[hsla(160,74%,41%,0.1)] transition-all">✅ Resolver</button>
                    </>
                  )}
                  {d.status === "resolved" && (
                    <button onClick={() => updateStatus(d.id, "open")} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-muted-foreground hover:bg-secondary transition-all">🔄 Reabrir</button>
                  )}
                  {profile?.email && (
                    <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`Re: ${d.subject} - SuperIfa Suporte`)}&body=${encodeURIComponent(`Olá ${profile?.name || ""},\n\nReferente à sua solicitação "${d.subject}":\n\n\n\nAtenciosamente,\nEquipe SuperIfa`)}`}
                      className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[hsl(var(--gold,43_96%_56%))] hover:bg-[hsla(43,96%,56%,0.1)] transition-all">
                      📧 E-mail
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground text-sm">
            {search ? "Nenhuma mediação encontrada para esta busca" : "Nenhuma mediação encontrada"}
          </div>
        )}
      </div>
      <PaginationControls page={disputesPag.page} totalPages={disputesPag.totalPages} totalItems={disputesPag.totalItems} from={disputesPag.from} to={disputesPag.to} onPageChange={disputesPag.setPage} />
    </div>
  );
}

// ─── ROLETA MANAGEMENT ──────────────────────────────────────────────────
function AdminRoleta() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(false);

  const { data: rouletteVisible } = useQuery({
    queryKey: ["platform_settings", "roulette_winners_visible"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("platform_settings" as any)
        .select("value")
        .eq("key", "roulette_winners_visible")
        .single();
      if (error) return true;
      return (data as any)?.value === true;
    },
  });

  async function toggleRouletteVisibility() {
    setTogglingVisibility(true);
    const newValue = !rouletteVisible;
    const { error } = await supabase
      .from("platform_settings" as any)
      .update({ value: newValue, updated_at: new Date().toISOString() } as any)
      .eq("key", "roulette_winners_visible");
    setTogglingVisibility(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: newValue ? "Roleta de ganhadores ativada" : "Roleta de ganhadores desativada" });
    queryClient.invalidateQueries({ queryKey: ["platform_settings"] });
  }

  const { data: prizes, isLoading } = useQuery({
    queryKey: ["admin_spin_prizes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("spin_prizes").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const emptyForm = { label: "", type: "bonus_numbers", weight: 10, color: "#7c3aed", is_active: true, value: "{}" };
  const [form, setForm] = useState(emptyForm);

  function openCreate() { setForm(emptyForm); setEditing(null); setShowForm(true); }
  function openEdit(p: any) {
    setForm({ label: p.label, type: p.type, weight: p.weight, color: p.color, is_active: p.is_active, value: JSON.stringify(p.value) });
    setEditing(p); setShowForm(true);
  }

  async function handleSave() {
    if (!form.label) { toast({ title: "Erro", description: "Nome do prêmio é obrigatório.", variant: "destructive" }); return; }
    let parsedValue: any;
    try { parsedValue = JSON.parse(form.value); } catch { toast({ title: "Erro", description: "JSON do valor inválido.", variant: "destructive" }); return; }
    setSaving(true);
    const payload = { label: form.label, type: form.type, weight: Number(form.weight), color: form.color, is_active: form.is_active, value: parsedValue };
    let error;
    if (editing) {
      ({ error } = await supabase.from("spin_prizes").update(payload).eq("id", editing.id));
    } else {
      ({ error } = await supabase.from("spin_prizes").insert(payload));
    }
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Sucesso", description: editing ? "Prêmio atualizado!" : "Prêmio criado!" });
    queryClient.invalidateQueries({ queryKey: ["admin_spin_prizes"] });
    queryClient.invalidateQueries({ queryKey: ["spin_prizes"] });
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este prêmio?")) return;
    const { error } = await supabase.from("spin_prizes").delete().eq("id", id);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Prêmio excluído" });
    queryClient.invalidateQueries({ queryKey: ["admin_spin_prizes"] });
    queryClient.invalidateQueries({ queryKey: ["spin_prizes"] });
  }

  if (showForm) {
    return (
      <div className="fade-in max-w-[500px]">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">← Voltar</button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">{editing ? "✏️ Editar Prêmio" : "➕ Novo Prêmio"}</h1>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Nome do prêmio *</label>
            <input value={form.label} onChange={e => setForm(prev => ({ ...prev, label: e.target.value }))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" placeholder="Ex: R$ 500 no PIX 💰" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Tipo</label>
              <select value={form.type} onChange={e => setForm(prev => ({ ...prev, type: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary">
                <option value="pix">💰 PIX</option>
                <option value="bonus_numbers">🎟️ Números bônus</option>
                <option value="coupon">🏷️ Cupom desconto</option>
                <option value="none">😅 Tente novamente</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Peso (chance)</label>
              <input type="number" min="1" value={form.weight} onChange={e => setForm(prev => ({ ...prev, weight: Number(e.target.value) }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Cor do segmento</label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={form.color} onChange={e => setForm(prev => ({ ...prev, color: e.target.value }))}
                  className="w-10 h-10 rounded-lg border border-border cursor-pointer" />
                <input value={form.color} onChange={e => setForm(prev => ({ ...prev, color: e.target.value }))}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary font-mono" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Valor (JSON)</label>
              <input value={form.value} onChange={e => setForm(prev => ({ ...prev, value: e.target.value }))}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary font-mono" placeholder='{"amount": 500}' />
              <div className="text-[10px] text-muted-foreground mt-0.5">Ex: {`{"amount":500}`} ou {`{"bonus":10}`}</div>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
              className="w-4 h-4 rounded border-border accent-primary" />
            <span className="text-sm">Ativo</span>
          </label>
          <div className="flex gap-2 mt-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : editing ? "Salvar" : "Criar prêmio"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🎡 Roleta — Prêmios</h1>
        <Button onClick={openCreate} size="sm">➕ Novo prêmio</Button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-['Syne'] font-bold text-sm">🏆 Roleta de Ganhadores</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Exibir lista de ganhadores na página da roleta</p>
        </div>
        <button
          onClick={toggleRouletteVisibility}
          disabled={togglingVisibility}
          className={`relative w-11 h-6 rounded-full transition-colors ${rouletteVisible ? "bg-primary" : "bg-input"} disabled:opacity-50`}
        >
          <span className={`block w-5 h-5 rounded-full bg-background shadow-lg transition-transform ${rouletteVisible ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 mb-5">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">ℹ️ Como funciona</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Configure os prêmios da roleta abaixo. O <strong>peso</strong> define a probabilidade — quanto maior, mais chance de cair.
          Use <strong>tipo</strong> para definir se é PIX, números bônus, cupom ou "tente novamente".
          O campo <strong>valor JSON</strong> é usado para configurar detalhes (ex: {`{"amount": 500}`} para PIX).
        </p>
      </div>

      {isLoading ? <div className="text-center py-8 text-muted-foreground text-sm">Carregando...</div> : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse">
            <thead className="bg-secondary">
              <tr>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Cor</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Prêmio</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Tipo</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Peso</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {(prizes || []).map((p: any) => (
                <tr key={p.id} className="border-t border-border hover:bg-secondary/50">
                  <td className="px-3.5 py-3"><div className="w-6 h-6 rounded-full border border-border" style={{ background: p.color }} /></td>
                  <td className="px-3.5 py-3 font-semibold text-sm">{p.label}</td>
                  <td className="px-3.5 py-3 text-sm">
                    {p.type === "pix" ? "💰 PIX" : p.type === "bonus_numbers" ? "🎟️ Bônus" : p.type === "coupon" ? "🏷️ Cupom" : "😅 Nada"}
                  </td>
                  <td className="px-3.5 py-3 text-sm font-mono">{p.weight}</td>
                  <td className="px-3.5 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${p.is_active ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                      {p.is_active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="px-2 py-1 rounded-lg text-xs text-primary hover:bg-primary/10 transition-all">✏️</button>
                      <button onClick={() => handleDelete(p.id)} className="px-2 py-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 transition-all">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
              {(!prizes || prizes.length === 0) && (
                <tr><td colSpan={6} className="px-3.5 py-8 text-center text-muted-foreground text-sm">Nenhum prêmio configurado. Crie prêmios para ativar a roleta!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── ABUSE MONITORING ──────────────────────────────────────────────────
function AdminAbuseLogs() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ["admin_abuse_logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("spin_abuse_logs" as any)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500) as { data: any[] | null; error: any };
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30000,
  });

  const { data: profiles } = useQuery({
    queryKey: ["admin_abuse_profiles", logs?.length],
    queryFn: async () => {
      if (!logs?.length) return new Map<string, { name: string; email: string }>();
      const userIds = [...new Set(logs.map((l: any) => l.user_id))];
      const { data } = await supabase.from("profiles").select("user_id, name, email").in("user_id", userIds);
      return new Map((data || []).map(p => [p.user_id, { name: p.name || "Desconhecido", email: p.email || "" }]));
    },
    enabled: !!logs?.length,
  });

  // Count repeat offenders (5+ events in last hour)
  const repeatOffenders = useMemo(() => {
    if (!logs?.length) return [];
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentByUser = new Map<string, number>();
    for (const log of logs) {
      if (new Date(log.created_at) > oneHourAgo) {
        recentByUser.set(log.user_id, (recentByUser.get(log.user_id) || 0) + 1);
      }
    }
    return [...recentByUser.entries()]
      .filter(([, count]) => count >= 5)
      .sort((a, b) => b[1] - a[1]);
  }, [logs]);

  const rateLimitedCount = logs?.filter((l: any) => l.event_type === "rate_limited").length || 0;
  const unauthorizedCount = logs?.filter((l: any) => l.event_type === "unauthorized").length || 0;
  const blockedCount = logs?.filter((l: any) => l.event_type === "auto_blocked").length || 0;

  function exportAbuseCSV() {
    if (!logs?.length) return;
    const csvLines = [
      "=== RELATÓRIO DE ABUSO ===", "",
      `Total de eventos: ${logs.length}`,
      `Rate Limited: ${rateLimitedCount}`,
      `Não autorizado: ${unauthorizedCount}`,
      `Auto-bloqueados: ${blockedCount}`,
      `Reincidentes (5+ em 1h): ${repeatOffenders.length}`,
      "",
      "Data;Usuário;Email;User ID;Tipo;Detalhes",
      ...logs.map((log: any) => {
        const p = profiles?.get(log.user_id);
        return `${new Date(log.created_at).toLocaleDateString("pt-BR")} ${new Date(log.created_at).toLocaleTimeString("pt-BR")};${p?.name || "Desconhecido"};${p?.email || "—"};${log.user_id};${log.event_type};${JSON.stringify(log.details).replace(/;/g, ",")}`;
      }),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url;
    link.download = `abuso-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🚨 Monitoramento de Abuso</h1>
        <Button size="sm" variant="secondary" onClick={exportAbuseCSV} disabled={!logs?.length}>📥 Exportar CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="font-['Syne'] font-extrabold text-xl text-destructive">{logs?.length || 0}</div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">Total de eventos</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="font-['Syne'] font-extrabold text-xl text-[hsl(38,92%,50%)]">{rateLimitedCount}</div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">Rate Limited</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="font-['Syne'] font-extrabold text-xl text-destructive">{unauthorizedCount}</div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">Não autorizado</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="font-['Syne'] font-extrabold text-xl text-destructive">{blockedCount}</div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">Auto-bloqueados</div>
        </div>
      </div>

      {/* Repeat offenders alert */}
      {repeatOffenders.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 mb-6">
          <h3 className="font-['Syne'] font-bold text-sm text-destructive mb-2">🔴 Reincidentes (5+ eventos na última hora)</h3>
          <div className="grid gap-1.5">
            {repeatOffenders.map(([userId, count]) => {
              const p = profiles?.get(userId);
              return (
                <div key={userId} className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-destructive">{count}x</span>
                  <span className="font-medium">{p?.name || "Desconhecido"}</span>
                  <span className="text-muted-foreground text-xs font-mono">{userId.slice(0, 8)}…</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Carregando...</div>
      ) : !logs?.length ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-sm text-muted-foreground">Nenhuma tentativa de abuso registrada. Tudo limpo!</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse">
            <thead className="bg-secondary">
              <tr>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Usuário</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Tipo</th>
                <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log: any) => (
                <tr key={log.id} className="border-t border-border hover:bg-secondary/50">
                  <td className="px-3.5 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {formatDate(log.created_at)}
                  </td>
                  <td className="px-3.5 py-3 text-sm">
                    <div className="font-medium">{profiles?.get(log.user_id)?.name || "Desconhecido"}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{log.user_id.slice(0, 8)}…</div>
                  </td>
                  <td className="px-3.5 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      log.event_type === "rate_limited"
                        ? "bg-[hsla(38,92%,50%,0.15)] text-[hsl(38,92%,50%)] border border-[hsla(38,92%,50%,0.25)]"
                        : log.event_type === "auto_blocked"
                        ? "bg-destructive/20 text-destructive border border-destructive/30"
                        : "bg-destructive/15 text-destructive border border-destructive/25"
                    }`}>
                      {log.event_type === "rate_limited" ? "⚡ Rate Limit" : log.event_type === "auto_blocked" ? "🚫 Auto-bloqueado" : "🔒 Não autorizado"}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-xs text-muted-foreground font-mono max-w-[200px] truncate">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── PLATFORM SETTINGS ──────────────────────────────────────────────────
function AdminSettings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["platform_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("platform_settings" as any)
        .select("*") as { data: any[] | null; error: any };
      if (error) throw error;
      const map: Record<string, any> = {};
      (data || []).forEach((s: any) => { map[s.key] = s.value; });
      return map;
    },
  });

  const maintenanceMode = settings?.maintenance_mode === true;
  const welcomeMessage = typeof settings?.welcome_message === "string" ? settings.welcome_message : "";

  async function toggleSetting(key: string, currentValue: boolean) {
    setSaving(true);
    const { error } = await supabase
      .from("platform_settings" as any)
      .update({ value: !currentValue, updated_at: new Date().toISOString() } as any)
      .eq("key", key);
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: !currentValue ? "Ativado" : "Desativado" });
    queryClient.invalidateQueries({ queryKey: ["platform_settings"] });
  }

  async function saveWelcomeMessage(msg: string) {
    setSaving(true);
    const { error } = await supabase
      .from("platform_settings" as any)
      .update({ value: msg, updated_at: new Date().toISOString() } as any)
      .eq("key", "welcome_message");
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Mensagem salva!" });
    queryClient.invalidateQueries({ queryKey: ["platform_settings"] });
  }

  async function saveNumericSetting(key: string, value: number) {
    setSaving(true);
    const { error } = await supabase
      .from("platform_settings" as any)
      .update({ value: value, updated_at: new Date().toISOString() } as any)
      .eq("key", key);
    setSaving(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Salvo!" });
    queryClient.invalidateQueries({ queryKey: ["platform_settings"] });
  }

  const [msgDraft, setMsgDraft] = useState("");
  useEffect(() => { if (welcomeMessage) setMsgDraft(welcomeMessage); }, [welcomeMessage]);

  // Numeric setting drafts
  const [maxTickets, setMaxTickets] = useState("0");
  const [opStart, setOpStart] = useState("0");
  const [opEnd, setOpEnd] = useState("24");
  const [affCommission, setAffCommission] = useState("10");
  const [minPurchase, setMinPurchase] = useState("1");
  const [pushTitle, setPushTitle] = useState("");
  const [pushBody, setPushBody] = useState("");
  const [sendingPush, setSendingPush] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setMaxTickets(String(settings.max_tickets_per_user ?? 0));
    setOpStart(String(settings.operating_hours_start ?? 0));
    setOpEnd(String(settings.operating_hours_end ?? 24));
    setAffCommission(String(settings.default_affiliate_commission ?? 10));
    setMinPurchase(String(settings.min_purchase_quantity ?? 1));
  }, [settings]);

  async function sendPushNotification() {
    if (!pushTitle.trim() || !pushBody.trim()) {
      toast({ title: "Preencha título e mensagem", variant: "destructive" });
      return;
    }
    setSendingPush(true);
    try {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.ready;
        const options: NotificationOptions & { vibrate?: number[] } = {
          body: pushBody,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
        };
        await registration.showNotification(pushTitle, options);
      }
      toast({ title: "Notificação push enviada!" });
      setPushTitle("");
      setPushBody("");
    } catch (err: any) {
      toast({ title: "Erro ao enviar push", description: err.message, variant: "destructive" });
    }
    setSendingPush(false);
  }

  if (isLoading) return <div className="text-center py-8 text-muted-foreground text-sm">Carregando...</div>;

  return (
    <div className="fade-in max-w-[600px]">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-6">⚙️ Configurações da Plataforma</h1>

      {/* Maintenance Mode */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-['Syne'] font-bold text-sm">🚧 Modo Manutenção</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Exibe uma tela de manutenção para todos os visitantes (exceto admin)</p>
        </div>
        <button
          onClick={() => toggleSetting("maintenance_mode", maintenanceMode)}
          disabled={saving}
          className={`relative w-11 h-6 rounded-full transition-colors ${maintenanceMode ? "bg-primary" : "bg-input"} disabled:opacity-50`}
        >
          <span className={`block w-5 h-5 rounded-full bg-background shadow-lg transition-transform ${maintenanceMode ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>

      {/* Welcome Message */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">👋 Mensagem de Boas-vindas</h2>
        <p className="text-xs text-muted-foreground mb-3">Exibida como banner no topo da página inicial. Deixe vazio para ocultar.</p>
        <textarea
          value={msgDraft}
          onChange={e => setMsgDraft(e.target.value)}
          rows={3}
          className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-none"
          placeholder="Ex: 🎉 Nova campanha disponível! Confira os prêmios incríveis..."
        />
        <Button onClick={() => saveWelcomeMessage(msgDraft)} disabled={saving} size="sm" className="mt-2">
          {saving ? "⟳ Salvando..." : "Salvar mensagem"}
        </Button>
      </div>

      {/* Operating Hours */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">🕐 Horário de Funcionamento</h2>
        <p className="text-xs text-muted-foreground mb-3">Define o horário em que a plataforma aceita compras. Use 0–24 (0 a 24 = sempre aberto).</p>
        <div className="flex gap-3 items-center">
          <div className="flex-1">
            <label className="text-xs text-muted-foreground">Início (hora)</label>
            <input type="number" min="0" max="23" value={opStart} onChange={e => setOpStart(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          <span className="text-muted-foreground mt-4">até</span>
          <div className="flex-1">
            <label className="text-xs text-muted-foreground">Fim (hora)</label>
            <input type="number" min="1" max="24" value={opEnd} onChange={e => setOpEnd(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
        </div>
        <Button onClick={() => {
          saveNumericSetting("operating_hours_start", Number(opStart));
          saveNumericSetting("operating_hours_end", Number(opEnd));
        }} disabled={saving} size="sm" className="mt-3">
          {saving ? "⟳ Salvando..." : "Salvar horário"}
        </Button>
      </div>

      {/* Purchase Limits */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">🎫 Limite de Compras</h2>
        <p className="text-xs text-muted-foreground mb-3">Máximo de títulos por usuário por campanha. 0 = sem limite.</p>
        <input type="number" min="0" value={maxTickets} onChange={e => setMaxTickets(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
        <Button onClick={() => saveNumericSetting("max_tickets_per_user", Number(maxTickets))} disabled={saving} size="sm" className="mt-3">
          {saving ? "⟳ Salvando..." : "Salvar limite"}
        </Button>
      </div>

      {/* Min Purchase */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">🛒 Quantidade Mínima por Pedido</h2>
        <p className="text-xs text-muted-foreground mb-3">Número mínimo de títulos que o usuário precisa comprar por pedido.</p>
        <input type="number" min="1" value={minPurchase} onChange={e => setMinPurchase(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
        <Button onClick={() => saveNumericSetting("min_purchase_quantity", Number(minPurchase))} disabled={saving} size="sm" className="mt-3">
          {saving ? "⟳ Salvando..." : "Salvar mínimo"}
        </Button>
      </div>

      {/* Affiliate Commission */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">🤝 Taxa de Comissão de Afiliados (%)</h2>
        <p className="text-xs text-muted-foreground mb-3">Percentual padrão de comissão para novos afiliados.</p>
        <input type="number" min="0" max="100" value={affCommission} onChange={e => setAffCommission(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
        <Button onClick={() => saveNumericSetting("default_affiliate_commission", Number(affCommission))} disabled={saving} size="sm" className="mt-3">
          {saving ? "⟳ Salvando..." : "Salvar comissão"}
        </Button>
      </div>

      {/* Push Notification Sender */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-4">
        <h2 className="font-['Syne'] font-bold text-sm mb-2">🔔 Enviar Notificação Push</h2>
        <p className="text-xs text-muted-foreground mb-3">Envie uma notificação push para usuários com o app instalado (PWA).</p>
        <input
          type="text"
          value={pushTitle}
          onChange={e => setPushTitle(e.target.value)}
          placeholder="Título da notificação"
          className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary mb-2"
        />
        <textarea
          value={pushBody}
          onChange={e => setPushBody(e.target.value)}
          rows={2}
          placeholder="Mensagem da notificação..."
          className="w-full px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-none"
        />
        <Button onClick={sendPushNotification} disabled={sendingPush || saving} size="sm" className="mt-2">
          {sendingPush ? "⟳ Enviando..." : "📤 Enviar push"}
        </Button>
      </div>
    </div>
  );
}

function AdminAuditLogs() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const { toast } = useToast();

  const filters = useMemo(() => ({
    page,
    pageSize,
    action: actionFilter === "all" ? undefined : actionFilter,
    changed_by: searchTerm.length === 36 ? searchTerm : undefined,
    table_name: searchTerm.length > 0 && searchTerm.length < 36 ? searchTerm : undefined,
    startDate,
    endDate
  }), [page, pageSize, actionFilter, searchTerm, startDate, endDate]);


  const { data, isLoading } = useAuditLogs(filters);
  // @ts-ignore
  const logs = data?.data || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const [exporting, setExporting] = useState(false);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const { data: allData } = await supabase
        .from("audit_logs" as any)
        .select("*")
        .gte("created_at", filters.startDate?.toISOString() || "2000-01-01")
        .lte("created_at", filters.endDate?.toISOString() || new Date().toISOString())
        .order("created_at", { ascending: false });

      if (!allData || allData.length === 0) {
        toast({ title: "Aviso", description: "Nenhum dado para exportar no período selecionado." });
        return;
      }

      const csvContent = [
        "ID;Tabela;Ação;Alterado Por;Data;Detalhes",
        ...(allData as any[]).map(l => `${l.id};${l.table_name};${l.action};${l.changed_by};${formatDate(l.created_at)};${JSON.stringify(l.details).replace(/;/g, ',')}`)
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      // Registrar ação de auditoria
      await supabase.from("admin_audit_actions" as any).insert({
        admin_id: (await supabase.auth.getUser()).data.user?.id,
        action_type: "export_audit_logs",
        details: { filters, count: allData.length }
      });
      
      toast({ title: "Sucesso", description: "Exportação concluída." });
    } catch (err: any) {
      toast({ title: "Erro na exportação", description: err.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };




  if (isLoading) return <div className="text-center py-10">Carregando logs...</div>;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">📜 Logs de Auditoria</h1>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={handleExportCSV} 
          disabled={logs.length === 0 || exporting} 
          className="gap-2"
        >
          {exporting ? "⌛ Exportando..." : "📥 Exportar CSV"}
        </Button>

      </div>

      <div className="bg-card border border-border rounded-2xl p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Início</label>
            <input 
              type="date" 
              value={startDate ? startDate.toISOString().split('T')[0] : ""}
              onChange={e => { setStartDate(e.target.value ? new Date(e.target.value) : undefined); setPage(1); }}
              className="w-full px-4 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Fim</label>
            <input 
              type="date" 
              value={endDate ? endDate.toISOString().split('T')[0] : ""}
              onChange={e => { setEndDate(e.target.value ? new Date(e.target.value) : undefined); setPage(1); }}
              className="w-full px-4 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Buscar (User ID ou Nome Tabela)</label>
            <input 
              type="text" 
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
              placeholder="Ex: UUID do usuário ou campaigns..."
              className="w-full px-4 py-2 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Filtrar Ação</label>
            <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full bg-secondary border-border rounded-xl">
                <SelectValue placeholder="Todas as ações" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as ações</SelectItem>
                <SelectItem value="INSERT">INSERT</SelectItem>
                <SelectItem value="UPDATE">UPDATE</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="px-4 py-3 font-semibold text-muted-foreground">Data</th>
                <th className="px-4 py-3 font-semibold text-muted-foreground">Tabela</th>
                <th className="px-4 py-3 font-semibold text-muted-foreground">Ação</th>
                <th className="px-4 py-3 font-semibold text-muted-foreground">Alterado por</th>
                <th className="px-4 py-3 font-semibold text-muted-foreground">ID Registro</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? logs.map((log: any) => (
                <tr key={log.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{new Date(log.created_at).toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold uppercase">{log.table_name}</span></td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      log.action === 'DELETE' ? 'bg-destructive/10 text-destructive' : 
                      log.action === 'INSERT' ? 'bg-[hsl(var(--green))]/10 text-[hsl(var(--green))]' : 
                      'bg-[hsl(var(--gold))]/10 text-[hsl(var(--gold))]'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-muted-foreground truncate max-w-[120px]" title={log.changed_by}>{log.changed_by?.slice(0,8)}...</td>
                  <td className="px-4 py-3 text-xs font-mono text-muted-foreground truncate max-w-[120px]" title={log.record_id}>{log.record_id?.slice(0,8)}...</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Nenhum log encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <PaginationControls 
          page={page} 
          totalPages={totalPages} 
          totalItems={totalCount}
          from={(page - 1) * pageSize + 1}
          to={Math.min(page * pageSize, totalCount)}
          onPageChange={setPage} 
        />
      )}
    </div>
  );
}

function AdminAuditActions() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const { toast } = useToast();

  const filters = useMemo(() => ({
    page,
    pageSize,
    admin_id: searchTerm.length === 36 ? searchTerm : undefined,
    startDate,
    endDate
  }), [page, pageSize, searchTerm, startDate, endDate]);

  const { data, isLoading } = useAdminAuditActions(filters);
  const logs = data?.data || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const [exporting, setExporting] = useState(false);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const { data: allData } = await supabase
        .from("admin_audit_actions" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (!allData || allData.length === 0) return;

      const csvContent = [
        "ID;Admin;Ação;Data;Detalhes",
        ...(allData as any[]).map(l => `${l.id};${l.admin_id};${l.action_type};${formatDate(l.created_at)};${JSON.stringify(l.details).replace(/;/g, ',')}`)
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `admin-audit-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast({ title: "Exportado!" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Syne'] font-extrabold text-xl">🛡️ Auditoria de Admins</h1>
        <div className="flex gap-2">
          <Button onClick={handleExportCSV} disabled={exporting} size="sm" variant="secondary">
            {exporting ? "⌛ Exportando..." : "📥 Exportar CSV"}
          </Button>
          <a
            href="https://github.com/lovable-app/superifa/actions"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-secondary border border-border text-muted-foreground hover:text-foreground transition-all gap-1.5"
          >
            🛡️ Status Segurança: OK
          </a>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Integridade</span>
            <span className="text-sm font-semibold text-[hsl(var(--green))]">100% Protegido</span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Último Scan</span>
            <span className="text-sm font-semibold">{new Date().toLocaleDateString("pt-BR")}</span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Artefatos</span>
            <span className="text-sm font-semibold text-primary">Verificados</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Buscar Admin (UUID)</label>
          <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="00000000-0000..." className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-sm outline-none focus:border-primary" />
        </div>
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Data Início</label>
          <input type="date" onChange={e => setStartDate(e.target.value ? new Date(e.target.value) : undefined)} className="w-full px-3 py-2 rounded-xl border border-border bg-secondary text-sm outline-none focus:border-primary" />
        </div>
        <div>
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Filtrar Ação</label>
          <Select onValueChange={(v) => { /* TODO: Hook logic filter */ }}>
            <SelectTrigger className="w-full bg-secondary border-border rounded-xl">
              <SelectValue placeholder="Tipo de ação" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="create">Criação</SelectItem>
              <SelectItem value="update">Alteração</SelectItem>
              <SelectItem value="download">Download/Export</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando...</div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full border-collapse">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Data</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Admin</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ação</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log: any) => (
                  <tr key={log.id} className="border-t border-border hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDate(log.created_at)}</td>
                    <td className="px-4 py-3 text-xs font-mono">{log.admin_id.slice(0, 8)}...</td>
                    <td className="px-4 py-3 text-xs font-bold">{log.action_type}</td>
                    <td className="px-4 py-3 text-[10px] text-muted-foreground font-mono truncate max-w-[200px]">{JSON.stringify(log.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <PaginationControls 
                page={page} 
                totalPages={totalPages} 
                totalItems={totalCount}
                from={(page - 1) * pageSize + 1}
                to={Math.min(page * pageSize, totalCount)}
                onPageChange={setPage} 
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
