import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Trophy } from "lucide-react";

interface BuyerRankingProps {
  campaignId: string;
}

export default function BuyerRanking({ campaignId }: BuyerRankingProps) {
  const { data: ranking, isLoading } = useQuery({
    queryKey: ["buyer_ranking", campaignId],
    queryFn: async () => {
      // Get paid orders grouped by user
      const { data: orders } = await supabase
        .from("orders")
        .select("user_id, quantity_paid, bonus_tickets_total")
        .eq("campaign_id", campaignId)
        .in("status", ["paid", "confirmed"]);

      if (!orders || orders.length === 0) return [];

      // Aggregate by user
      const map: Record<string, number> = {};
      orders.forEach((o) => {
        map[o.user_id] = (map[o.user_id] || 0) + (o.quantity_paid || 0) + (o.bonus_tickets_total || 0);
      });

      const userIds = Object.keys(map);

      // Fetch profile names
      const { data: profiles } = await supabase
        .from("profiles_public")
        .select("user_id, name, avatar_url")
        .in("user_id", userIds);

      const profileMap: Record<string, { name: string; avatar_url: string | null }> = {};
      (profiles || []).forEach((p) => {
        if (p.user_id) profileMap[p.user_id] = { name: p.name || "Anônimo", avatar_url: p.avatar_url };
      });

      return Object.entries(map)
        .map(([userId, total]) => ({
          userId,
          total,
          name: profileMap[userId]?.name || "Anônimo",
          avatar: profileMap[userId]?.avatar_url,
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 10);
    },
    staleTime: 30_000,
  });

  if (isLoading || !ranking || ranking.length === 0) return null;

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="bg-card border border-border rounded-2xl p-4 mt-4">
      <h3 className="font-['Syne'] font-bold text-sm mb-3 flex items-center gap-2">
        <Trophy className="w-4 h-4 text-[hsl(var(--gold))]" /> Ranking de Compradores
      </h3>
      <div className="space-y-2">
        {ranking.map((buyer, i) => {
          const maskName = (name: string) => {
            if (name.length <= 3) return name[0] + "***";
            return name.slice(0, 3) + "***";
          };
          return (
            <div
              key={buyer.userId}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all animate-fade-in ${
                i < 3 ? "bg-[hsla(var(--gold)/0.08)] border border-[hsla(var(--gold)/0.15)]" : "bg-secondary/50"
              }`}
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
            >
              <span className="text-base w-6 text-center font-bold">
                {i < 3 ? medals[i] : `${i + 1}º`}
              </span>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-semibold truncate block">{maskName(buyer.name)}</span>
              </div>
              <span className="text-xs font-bold text-primary whitespace-nowrap">
                {buyer.total.toLocaleString("pt-BR")} títulos
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
