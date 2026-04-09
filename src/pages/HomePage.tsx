import { Link } from "react-router-dom";
import { useCampaigns, useWinners } from "@/hooks/useSupabaseQuery";
import { formatCurrency } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { motion, type Variants } from "framer-motion";
import { useSEO } from "@/hooks/useSEO";
import bannerImg from "@/assets/banner-superifa.png";
import PWAInstallButton from "@/components/PWAInstallButton";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function HomePage() {
  useSEO({ title: undefined, description: "A plataforma mais segura para rifas online. Campanhas transparentes, sorteios justos e prêmios incríveis!", canonical: "https://superifa.lovable.app/" });
  const { data: campaigns, isLoading: loadingCampaigns } = useCampaigns();
  const { data: winners, isLoading: loadingWinners } = useWinners();

  const { data: settings } = useQuery({
    queryKey: ["platform_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("platform_settings" as any)
        .select("*") as { data: any[] | null; error: any };
      if (error) return {};
      const map: Record<string, any> = {};
      (data || []).forEach((s: any) => { map[s.key] = s.value; });
      return map;
    },
    staleTime: 30000,
  });
  const welcomeMessage = typeof settings?.welcome_message === "string" && settings.welcome_message.trim() ? settings.welcome_message : "";

  const activeCampaigns = campaigns?.filter(c => c.status === "active") || [];

  const stats = [
    { value: "10K+", label: "Números vendidos", icon: "🎫" },
    { value: formatCurrency(50000), label: "Em prêmios", icon: "💰" },
    { value: String(activeCampaigns.length), label: "Campanhas ativas", icon: "🎯" },
    { value: "100%", label: "Sorteios justos", icon: "✅" },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants}>
      {/* Welcome Message Banner */}
      {welcomeMessage && (
        <motion.div variants={itemVariants} className="mb-4 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-center text-sm font-medium text-foreground">
          {welcomeMessage}
        </motion.div>
      )}
      {/* Hero with Banner */}
      <motion.div variants={itemVariants} className="text-center py-8 md:py-12 px-4" style={{ background: "radial-gradient(ellipse 80% 60% at 50% -20%, hsla(255,58%,65%,0.15), transparent)" }}>
        <motion.img
          src={bannerImg}
          alt="SuperIfa — Participe das melhores rifas!"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-[320px] md:max-w-[400px] w-full h-auto rounded-2xl mb-6"
        />
        <motion.h1
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="font-['Syne'] font-extrabold text-[clamp(28px,5vw,48px)] leading-[1.15] mb-4 bg-gradient-to-br from-foreground to-primary bg-clip-text text-transparent"
        >
          SuperIfa — Rifas Online
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-muted-foreground text-[15px] max-w-[520px] mx-auto mb-7 leading-relaxed"
        >
          A plataforma mais segura e transparente para rifas online. Escolha sua campanha, compre seus números e concorra a prêmios incríveis!
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex gap-3 justify-center flex-wrap"
        >
          <Link to="/campanhas"><Button size="lg">🎯 Ver campanhas</Button></Link>
          <Link to="/ganhadores"><Button variant="secondary" size="lg">🏆 Ganhadores</Button></Link>
          <PWAInstallButton />
        </motion.div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            whileHover={{ scale: 1.04, y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="bg-card border border-border rounded-2xl p-4 cursor-default"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-['Syne'] font-extrabold text-2xl">{s.value}</span>
              <span className="text-base">{s.icon}</span>
            </div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Active campaigns */}
      <motion.div variants={itemVariants} className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-['Syne'] font-extrabold text-xl">🎯 Campanhas Ativas</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Escolha uma campanha e participe agora</p>
        </div>
        <Link to="/campanhas"><Button variant="secondary" size="sm">Ver todas</Button></Link>
      </motion.div>

      {loadingCampaigns ? (
        <div className="text-center py-8 text-muted-foreground">Carregando campanhas...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {activeCampaigns.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ y: -6, scale: 1.02 }}
            >
              <Link to={`/campanha/${c.slug}`} className="block group">
                <div className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_40px_hsla(255,58%,65%,0.15)] transition-colors duration-200">
                  <div className="h-[120px] bg-gradient-to-br from-secondary to-card flex items-center justify-center text-5xl relative overflow-hidden">
                    <span>🎯</span>
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-['Syne'] font-extrabold text-[15px] mb-1 group-hover:text-primary transition-colors">{c.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{c.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground">A partir de</span>
                        <div className="font-['Syne'] font-extrabold text-primary">{formatCurrency(c.price_per_ticket)}</div>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
                        ● Ativa
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Winners */}
      <motion.div variants={itemVariants} className="mb-5">
        <h2 className="font-['Syne'] font-extrabold text-xl mb-1">🏆 Últimos Ganhadores</h2>
        <p className="text-sm text-muted-foreground">Veja quem já ganhou na SuperIfa</p>
      </motion.div>
      {loadingWinners ? (
        <div className="text-center py-8 text-muted-foreground">Carregando...</div>
      ) : (
        <div className="grid gap-3 mb-10">
          {(winners || []).slice(0, 3).map((w, i) => (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              whileHover={{ x: 4 }}
              className="bg-card border border-border rounded-2xl p-4 flex gap-4 items-center"
            >
              <span className="text-4xl">🏆</span>
              <div className="flex-1">
                <div className="font-['Syne'] font-bold text-[15px]">{w.name}</div>
                <div className="text-xs text-muted-foreground">{w.campaign}</div>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]">
                  {w.prize}
                </span>
                <div className="text-[11px] text-muted-foreground mt-1">{w.date}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
