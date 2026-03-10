import { Link, useNavigate } from "react-router-dom";
import { useCampaigns } from "@/hooks/useSupabaseQuery";
import { formatCurrency } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function CampaignsPage() {
  const { data: campaigns, isLoading } = useCampaigns();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const activeCampaigns = campaigns?.filter(c => c.status === "active") || [];

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-['Syne'] font-extrabold text-xl">🎯 Campanhas</h1>
          <p className="text-sm text-muted-foreground mt-1">Escolha uma campanha e participe</p>
        </div>
        {isAdmin && (
          <Button size="sm" className="gap-1.5" onClick={() => {
            navigate("/admin");
            setTimeout(() => window.dispatchEvent(new CustomEvent('admin-open-create-campaign')), 300);
          }}>
            <Plus className="w-4 h-4" /> Nova Campanha
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando campanhas...</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeCampaigns.map((c, i) => (
            <Link to={`/campanha/${c.slug}`} key={c.id} className="block group">
              <div
                className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_40px_hsla(255,58%,65%,0.15)] transition-all duration-200 hover:-translate-y-0.5 fade-in"
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <div className="h-[120px] bg-gradient-to-br from-secondary to-card flex items-center justify-center text-5xl relative overflow-hidden">
                  <span>🎯</span>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80" />
                </div>
                <div className="p-4">
                  <h3 className="font-['Syne'] font-extrabold text-[15px] mb-1 group-hover:text-primary transition-colors">{c.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">{c.description}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted-foreground">A partir de</span>
                      <div className="font-['Syne'] font-extrabold text-primary text-lg">{formatCurrency(c.price_per_ticket)}</div>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">
                      ● Ativa
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
