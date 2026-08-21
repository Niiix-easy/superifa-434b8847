import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAnnouncementBySlug } from "@/hooks/useSupabaseQuery";
import { formatDate } from "@/lib/mockData";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";

export default function AnnouncementDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: a, isLoading } = useAnnouncementBySlug(slug || "");
  useSEO({ 
    title: a?.title || "Comunicado", 
    description: a?.body?.slice(0, 160) || "Detalhes do comunicado SuperIfa." 
  });

  if (isLoading) return <div className="text-center py-16 text-muted-foreground">Carregando...</div>;

  if (!a) return (
    <div className="text-center py-16">
      <p>Não encontrado.</p>
      <Link to="/comunicados"><Button className="mt-4"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button></Link>
    </div>
  );

  return (
    <div className="fade-in">
      <Link to="/comunicados" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </Link>
      <div className="bg-card border border-border rounded-2xl p-6">
        {a.is_pinned && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)] mb-3">
            📌 Fixado
          </span>
        )}
        <h1 className="font-['Syne'] font-extrabold text-xl md:text-2xl mb-2">{a.title}</h1>
        <div className="text-xs text-muted-foreground mb-5">{formatDate(a.created_at)}</div>
        <div className="text-muted-foreground leading-relaxed text-sm">{a.body}</div>
      </div>
    </div>
  );
}
