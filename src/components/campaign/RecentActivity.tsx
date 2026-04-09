import { useState, useEffect } from "react";
import { Activity } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ActivityItem {
  id: string;
  quantity: number;
  created_at: string;
  buyer_name: string;
}

export default function RecentActivity({ campaignId }: { campaignId: string }) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecent = async () => {
    const { data: orders } = await supabase
      .from("orders")
      .select("id, quantity_paid, bonus_tickets_total, created_at, user_id")
      .eq("campaign_id", campaignId)
      .in("status", ["paid", "confirmed"])
      .order("created_at", { ascending: false })
      .limit(10);

    if (!orders || orders.length === 0) {
      setActivities([]);
      setLoading(false);
      return;
    }

    const userIds = [...new Set(orders.map(o => o.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("user_id, name")
      .in("user_id", userIds);

    const profileMap: Record<string, string> = {};
    (profiles || []).forEach(p => {
      const name = p.name || "Anônimo";
      // Mask name for privacy: "João S."
      const parts = name.split(" ");
      profileMap[p.user_id] = parts.length > 1
        ? `${parts[0]} ${parts[1][0]}.`
        : parts[0];
    });

    setActivities(orders.map(o => ({
      id: o.id,
      quantity: (o.quantity_paid || 0) + (o.bonus_tickets_total || 0),
      created_at: o.created_at,
      buyer_name: profileMap[o.user_id] || "Participante",
    })));
    setLoading(false);
  };

  useEffect(() => {
    fetchRecent();

    const channel = supabase
      .channel(`activity-${campaignId}`)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "orders",
        filter: `campaign_id=eq.${campaignId}`,
      }, (payload) => {
        if (payload.new?.status === "paid" && payload.old?.status !== "paid") {
          fetchRecent();
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [campaignId]);

  if (loading && activities.length === 0) return null;
  if (activities.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-2xl p-4 mt-4">
      <h3 className="font-['Syne'] font-bold text-sm mb-3 flex items-center gap-2">
        <Activity className="w-4 h-4 text-primary" /> Atividade recente
      </h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {activities.map((a, i) => (
          <div
            key={a.id}
            className="flex items-center justify-between py-2 px-3 rounded-xl bg-secondary/50 text-sm animate-fade-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-primary font-bold text-base">🎫</span>
              <div className="min-w-0">
                <span className="font-semibold text-foreground truncate block">
                  {a.buyer_name}
                </span>
                <span className="text-xs text-muted-foreground">
                  comprou {a.quantity} número{a.quantity !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
              {formatDistanceToNow(new Date(a.created_at), { addSuffix: true, locale: ptBR })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
