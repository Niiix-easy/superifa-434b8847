import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

function useSpinPrizesActive() {
  return useQuery({
    queryKey: ["spin_prizes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("spin_prizes")
        .select("*")
        .eq("is_active", true)
        .order("weight", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

function useSpinResultsWithProfiles() {
  return useQuery({
    queryKey: ["spin_results_with_profiles"],
    queryFn: async () => {
      // Use public view to get winning results (accessible to all users)
      const { data: results, error } = await supabase
        .from("spin_results_public" as any)
        .select("*")
        .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
      if (error) throw error;
      if (!results || results.length === 0) return [];

      // Get unique user_ids
      const userIds = [...new Set(results.map((r: any) => r.user_id))];
      const { data: profiles } = await supabase
        .from("profiles_public")
        .select("user_id, name")
        .in("user_id", userIds as string[]);

      const profileMap = new Map((profiles || []).map(p => [p.user_id, p.name]));

      return results.map((r: any) => ({
        ...r,
        winner_name: profileMap.get(r.user_id) || "Ganhador",
      }));
    },
  });
}

const TYPE_COLORS: Record<string, string> = {
  pix: "bg-[hsl(38,92%,50%)] text-[hsl(230,22%,7%)]",
  bonus_numbers: "bg-primary text-primary-foreground",
  coupon: "bg-[hsl(160,74%,41%)] text-[hsl(230,22%,7%)]",
};

const TYPE_BORDER: Record<string, string> = {
  pix: "border-[hsl(38,92%,50%)]",
  bonus_numbers: "border-primary",
  coupon: "border-[hsl(160,74%,41%)]",
};

export default function RoletaPrizeList() {
  const { data: prizes } = useSpinPrizesActive();
  const { data: results } = useSpinResultsWithProfiles();

  const { data: isVisible, isLoading: loadingVisibility } = useQuery({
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

  const activePrizes = (prizes || []).filter(p => p.type !== "none");

  if (loadingVisibility || isVisible === false || activePrizes.length === 0) return null;

  // Map each prize to its winner (if any)
  const prizeSlots = activePrizes.map(prize => {
    const winner = (results || []).find(r => r.prize_id === prize.id);
    return { ...prize, winner };
  });

  const totalPrizes = prizeSlots.length;
  const wonCount = prizeSlots.filter(p => p.winner).length;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <h2 className="font-['Syne'] font-extrabold text-lg">Roletas Instantâneas</h2>
          <span className="text-xs text-muted-foreground ml-1">ganhadores</span>
        </div>
        <div className="bg-card border border-border rounded-xl px-3 py-1.5 font-mono font-bold text-sm">
          <span className="text-primary">{wonCount}</span>
          <span className="text-muted-foreground">/{totalPrizes}</span>
        </div>
      </div>

      <div className="grid gap-2">
        {prizeSlots.map((prize) => {
          const isWon = !!prize.winner;
          const typeColor = TYPE_COLORS[prize.type] || "bg-secondary text-foreground";
          const borderColor = TYPE_BORDER[prize.type] || "border-border";

          return (
            <div
              key={prize.id}
              className={`flex items-center gap-3 rounded-xl border-l-4 px-4 py-3 transition-all ${borderColor} ${
                isWon ? "bg-card/60 opacity-75" : "bg-card"
              } border border-border`}
            >
              {/* Prize label badge */}
              <div
                className={`${typeColor} rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shadow-sm`}
              >
                {prize.label}
              </div>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Status */}
              {isWon ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground font-medium truncate max-w-[140px]">
                    {(prize.winner as any)?.winner_name || "Ganhador"}
                  </span>
                  <span className="text-base">🏆</span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-[hsl(160,74%,41%)]">
                  Disponível
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
