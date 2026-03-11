import { useState, useEffect } from "react";
import { useSEO } from "@/hooks/useSEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import RouletteWheel from "@/components/RouletteWheel";
import RoletaPrizeList from "@/components/RoletaPrizeList";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/mockData";

function useSpinPrizes() {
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

function useSpinCredits(userId: string | undefined) {
  return useQuery({
    queryKey: ["spin_credits", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("spin_credits")
        .select("*")
        .eq("user_id", userId!);
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

function useSpinHistory(userId: string | undefined) {
  return useQuery({
    queryKey: ["spin_results", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("spin_results")
        .select("*")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export default function RoletaPage() {
  useSEO({
    title: "Roleta da Sorte",
    description: "Gire a roleta e ganhe prêmios incríveis! Números bônus, cupons de desconto e PIX.",
    canonical: "https://superifa.lovable.app/roleta",
  });

  const { user } = useAuth();
  const { data: prizes, isLoading: loadingPrizes } = useSpinPrizes();
  const { data: credits } = useSpinCredits(user?.id);
  const { data: history } = useSpinHistory(user?.id);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const totalCredits = (credits || []).reduce((s, c) => s + c.credits, 0);

  const handleSpin = async (_prize: any) => {
    if (!user) return;

    // Use fully server-side spin function (credit + prize selection + result recording)
    const { data, error } = await supabase.rpc("execute_spin", { p_user_id: user.id });

    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }

    const result = data as any;
    if (result?.error) {
      const msg =
        result.error === "no_credits" ? "Sem giros disponíveis." :
        result.error === "rate_limited" ? (result.message || "Muitos giros em pouco tempo. Aguarde um momento.") :
        result.error === "blocked" ? (result.message || "Sua conta foi temporariamente bloqueada por excesso de tentativas.") :
        result.error;
      toast({ title: "Erro", description: msg, variant: "destructive" });
      return;
    }

    queryClient.invalidateQueries({ queryKey: ["spin_credits"] });
    queryClient.invalidateQueries({ queryKey: ["spin_results"] });

    if (result.type !== "none") {
      toast({ title: "🎉 Prêmio ganho!", description: result.label });
    }
  };

  if (!user) {
    return (
      <div className="max-w-[500px] mx-auto text-center py-16 fade-in">
        <div className="text-6xl mb-4">🎡</div>
        <h1 className="font-['Syne'] font-extrabold text-2xl mb-2">Roleta da Sorte</h1>
        <p className="text-muted-foreground text-sm mb-6">
          Faça login para girar a roleta e ganhar prêmios incríveis!
        </p>
        <Link to="/login"><Button size="lg">Fazer login</Button></Link>
      </div>
    );
  }

  if (loadingPrizes) {
    return <div className="text-center py-16 text-muted-foreground">Carregando roleta...</div>;
  }

  const wheelPrizes = (prizes || []).map(p => ({
    id: p.id,
    label: p.label,
    type: p.type,
    color: p.color,
    weight: p.weight,
    value: p.value,
  }));

  return (
    <div className="fade-in max-w-[700px] mx-auto">
      <div className="text-center mb-8">
        <h1 className="font-['Syne'] font-extrabold text-2xl mb-1">🎡 Roleta da Sorte</h1>
        <p className="text-sm text-muted-foreground">
          Compre pacotes para ganhar giros e concorra a prêmios!
        </p>
      </div>

      <RouletteWheel
        prizes={wheelPrizes}
        credits={totalCredits}
        onSpin={handleSpin}
      />

      {/* Prize list - Roletas Instantâneas */}
      <RoletaPrizeList />

      {/* How to get spins */}
      <div className="bg-card border border-border rounded-2xl p-5 mt-8">
        <h2 className="font-['Syne'] font-bold text-sm mb-3">🎟️ Como ganhar giros?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-secondary rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">📦</div>
            <div className="text-xs font-semibold">Compre pacotes</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Cada pacote dá giros na roleta</div>
          </div>
          <div className="bg-secondary rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">🎰</div>
            <div className="text-xs font-semibold">Gire a roleta</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Concorra a PIX, bônus e cupons</div>
          </div>
          <div className="bg-secondary rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">🎉</div>
            <div className="text-xs font-semibold">Ganhe prêmios</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Prêmios creditados na hora</div>
          </div>
        </div>
        <div className="mt-3 text-center">
          <Link to="/campanhas">
            <Button variant="secondary" size="sm" className="gap-1.5">🎯 Ver campanhas disponíveis</Button>
          </Link>
        </div>
      </div>

      {/* History */}
      {history && history.length > 0 && (
        <div className="mt-6">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">📜 Seus últimos giros</h2>
          <div className="grid gap-2">
            {history.map((h: any) => (
              <div key={h.id} className="bg-card border border-border rounded-xl p-3 flex items-center gap-3">
                <span className="text-xl">
                  {h.prize_type === "pix" ? "💰" : h.prize_type === "bonus_numbers" ? "🎟️" : h.prize_type === "coupon" ? "🏷️" : h.prize_type === "none" ? "😅" : "🎉"}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{h.prize_label}</div>
                  <div className="text-[11px] text-muted-foreground">{formatDate(h.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
