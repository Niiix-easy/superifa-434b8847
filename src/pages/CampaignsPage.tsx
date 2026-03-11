import { useState, useEffect } from "react";
import MediaGrid from "@/components/MediaGrid";
import { useSEO } from "@/hooks/useSEO";
import { Link, useSearchParams } from "react-router-dom";
import { useCampaigns } from "@/hooks/useSupabaseQuery";
import { formatCurrency } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { usePagination } from "@/hooks/usePagination";
import PaginationControls from "@/components/PaginationControls";

const emptyForm = {
  title: "", slug: "", description: "", status: "active",
  price_per_ticket: 1, meta_numeros: 10000, close_mode: "MANUAL",
  closes_at: "", apuracao_final: true, cover_url: "",
};

export default function CampaignsPage() {
  useSEO({ title: "Campanhas", description: "Veja todas as campanhas ativas e participe de sorteios incríveis no SuperIfa.", canonical: "https://superifa.lovable.app/campanhas" });
  const { data: campaigns, isLoading } = useCampaigns();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"all" | "active" | "draft" | "closed">("all");
  const [searchParams] = useSearchParams();

  // Track affiliate referral clicks
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) return;
    const tracked = sessionStorage.getItem(`ref_tracked_${ref}`);
    if (tracked) return;
    sessionStorage.setItem(`ref_tracked_${ref}`, "1");
    supabase.rpc("increment_affiliate_clicks" as any, { affiliate_code: ref }).then(() => {});
  }, [searchParams]);

  const filtered = (campaigns || []).filter(c => {
    if (filter === "all") return true;
    return c.status === filter;
  });

  const campPag = usePagination(filtered, { perPage: 9 });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function handleTitleChange(title: string) {
    setForm(prev => ({ ...prev, title }));
    const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    setForm(prev => ({ ...prev, slug }));
  }

  async function handleSave() {
    if (!form.title || !form.slug) {
      toast({ title: "Erro", description: "Título e slug são obrigatórios.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title, slug: form.slug, description: form.description || null,
      status: form.status, price_per_ticket: Number(form.price_per_ticket),
      meta_numeros: Number(form.meta_numeros), close_mode: form.close_mode,
      closes_at: form.closes_at || null, apuracao_final: form.apuracao_final,
      cover_url: form.cover_url || null,
    };
    const { error } = await supabase.from("campaigns").insert(payload);
    setSaving(false);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Sucesso", description: "Campanha criada!" });
    queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    setShowForm(false);
    setForm(emptyForm);
  }

  if (showForm && isAdmin) {
    return (
      <div className="fade-in max-w-[600px] mx-auto">
        <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Voltar
        </button>
        <h1 className="font-['Syne'] font-extrabold text-xl mb-5">➕ Nova Campanha</h1>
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
                id="campaign-media-input"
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
                const input = document.getElementById("campaign-media-input") as HTMLInputElement;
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
            <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? "⟳ Salvando..." : "Criar campanha"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-['Syne'] font-extrabold text-xl">🎯 Campanhas</h1>
          <p className="text-sm text-muted-foreground mt-1">Escolha uma campanha e participe</p>
        </div>
        {isAdmin && (
          <Button size="sm" className="gap-1.5" onClick={() => { setForm(emptyForm); setShowForm(true); }}>
            <Plus className="w-4 h-4" /> Nova Campanha
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex gap-1 p-1 bg-secondary rounded-xl border border-border mb-4 flex-wrap">
        {([
          { key: "all", label: "Todas" },
          { key: "active", label: "Ativas" },
          { key: "draft", label: "Rascunhos" },
          { key: "closed", label: "Encerradas" },
        ] as const).map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f.key ? "bg-card text-foreground border border-border" : "text-muted-foreground"}`}>
            {f.label} ({(campaigns || []).filter(c => f.key === "all" ? true : c.status === f.key).length})
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando campanhas...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Nenhuma campanha encontrada</div>
      ) : (
        <>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campPag.paginated.map((c, i) => {
            const statusConfig = c.status === "active"
              ? { badge: "● Ativa", cls: "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border-[hsla(160,74%,41%,0.25)]" }
              : c.status === "draft"
              ? { badge: "◌ Rascunho", cls: "bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border-[hsla(38,92%,50%,0.25)]" }
              : { badge: "✕ Encerrada", cls: "bg-destructive/15 text-destructive border-destructive/25" };

            return (
              <Link to={`/campanha/${c.slug}`} key={c.id} className="block group">
                <div
                  className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-[0_0_40px_hsla(255,58%,65%,0.15)] transition-all duration-200 hover:-translate-y-0.5 fade-in"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <div className="h-[120px] bg-gradient-to-br from-secondary to-card flex items-center justify-center text-5xl relative overflow-hidden">
                    {c.cover_url ? (
                      <img src={c.cover_url.split(",")[0].trim()} alt={c.title} className="w-full h-full object-cover" />
                    ) : (
                      <span>🎯</span>
                    )}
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
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusConfig.cls}`}>
                        {statusConfig.badge}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        <PaginationControls page={campPag.page} totalPages={campPag.totalPages} totalItems={campPag.totalItems} from={campPag.from} to={campPag.to} onPageChange={campPag.setPage} />
        </>
      )}
    </div>
  );
}
