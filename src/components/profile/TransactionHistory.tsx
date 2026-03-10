import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency, formatDate } from "@/lib/mockData";
import TransactionFilters from "./TransactionFilters";

interface Order {
  id: string;
  campaign_id: string | null;
  status: string;
  quantity_paid: number;
  bonus_tickets_total: number;
  coupon_code: string | null;
  total: number;
  discount_total: number;
  created_at: string;
}

interface Campaign {
  id: string;
  title: string;
}

interface TransactionHistoryProps {
  orders: Order[] | undefined;
  campaigns: Campaign[] | undefined;
}

function statusBadge(s: string) {
  if (s === "paid")
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
        ✅ Pago
      </span>
    );
  if (s === "pending")
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]">
        ⏳ Pendente
      </span>
    );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-destructive/15 text-destructive border border-destructive/25">
      ❌ Expirado
    </span>
  );
}

export default function TransactionHistory({ orders, campaigns }: TransactionHistoryProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 5;

  const getCampaignTitle = (id: string | null) =>
    campaigns?.find((c) => c.id === id)?.title || "—";

  const filtered = useMemo(() => {
    if (!orders) return [];
    let result = [...orders];

    if (statusFilter !== "all") {
      result = result.filter((o) => o.status === statusFilter);
    }

    if (periodFilter !== "all") {
      const days = periodFilter === "7d" ? 7 : periodFilter === "30d" ? 30 : 90;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      result = result.filter((o) => new Date(o.created_at) >= cutoff);
    }

    return result;
  }, [orders, statusFilter, periodFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safeePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safeePage - 1) * perPage, safeePage * perPage);

  // Reset page when filters change
  const handleStatusChange = (v: string) => { setStatusFilter(v); setPage(1); };
  const handlePeriodChange = (v: string) => { setPeriodFilter(v); setPage(1); };

  return (
    <div className="bg-card border border-border rounded-2xl p-5 mb-6">
      <h2 className="font-['Syne'] font-extrabold text-base mb-4">📊 Histórico de Transações</h2>

      <TransactionFilters
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        periodFilter={periodFilter}
        onPeriodChange={handlePeriodChange}
      />

      {!orders || orders.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Nenhuma transação ainda.{" "}
          <Link to="/campanhas" className="text-primary hover:underline">
            Compre números!
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Nenhuma transação encontrada com os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map((order) => (
            <div
              key={order.id}
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors"
            >
              <div className="text-2xl shrink-0">
                {order.status === "paid" ? "💚" : order.status === "pending" ? "🟡" : "🔴"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm">
                    {getCampaignTitle(order.campaign_id)}
                  </span>
                  {statusBadge(order.status)}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {order.quantity_paid} número{order.quantity_paid !== 1 ? "s" : ""}
                  {order.bonus_tickets_total > 0 && ` + ${order.bonus_tickets_total} bônus`}
                  {order.coupon_code && ` • Cupom: ${order.coupon_code}`}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  #{order.id.slice(0, 8)} • {formatDate(order.created_at)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-['Syne'] font-extrabold text-sm text-primary">
                  {formatCurrency(Number(order.total))}
                </div>
                {Number(order.discount_total) > 0 && (
                  <div className="text-[10px] text-[hsl(var(--green))]">
                    -{formatCurrency(Number(order.discount_total))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-border mt-3">
              <span className="text-[11px] text-muted-foreground">
                {filtered.length} resultado{filtered.length !== 1 ? "s" : ""} • Página {safeePage}/{totalPages}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  disabled={safeePage <= 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  disabled={safeePage >= totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
