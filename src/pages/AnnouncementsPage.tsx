import { Link } from "react-router-dom";
import { useAnnouncements } from "@/hooks/useSupabaseQuery";
import { formatDate } from "@/lib/mockData";
import { usePagination } from "@/hooks/usePagination";
import PaginationControls from "@/components/PaginationControls";
import { useSEO } from "@/hooks/useSEO";

export default function AnnouncementsPage() {
  const { data: announcements, isLoading } = useAnnouncements();
  const { paginated, page, setPage, totalPages, totalItems, from, to } = usePagination(announcements || [], { perPage: 10 });

  useSEO({ 
    title: page > 1 ? `Comunicados (Página ${page})` : "Comunicados", 
    description: "Fique por dentro de todas as novidades, atualizações e avisos da plataforma SuperIfa.",
    canonical: page > 1 ? `https://superifa.lovable.app/comunicados?page=${page}` : "https://superifa.lovable.app/comunicados",
    jsonLD: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Comunicados SuperIfa",
      "blogPosts": paginated?.map(a => ({
        "@type": "BlogPosting",
        "headline": a.title,
        "datePublished": a.created_at,
        "articleBody": a.body?.slice(0, 150),
        "url": `https://superifa.lovable.app/comunicado/${a.slug}`
      }))
    }
  });

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="font-['Syne'] font-extrabold text-xl">📢 Comunicados</h1>
        <p className="text-sm text-muted-foreground mt-1">Fique por dentro de tudo que acontece</p>
      </div>
      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando...</div>
      ) : (
        <>
          <div className="grid gap-3">
            {paginated.map((a, i) => (
              <Link key={a.id} to={`/comunicado/${a.slug}`}
                className="bg-card border border-border rounded-2xl p-4 flex gap-3.5 items-start hover:border-border hover:bg-secondary/50 transition-all fade-in cursor-pointer"
                style={{ animationDelay: `${i * 0.06}s` }}>
                <span className="text-base mt-0.5 shrink-0">{a.is_pinned ? "📌" : "📄"}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-['Syne'] font-bold text-sm">{a.title}</div>
                  <div className="text-muted-foreground text-xs mt-1 leading-relaxed line-clamp-2">{a.body?.slice(0, 100)}...</div>
                  <div className="text-muted-foreground text-[11px] mt-1.5">{formatDate(a.created_at)}</div>
                </div>
                {a.is_pinned && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)] shrink-0">
                    Fixado
                  </span>
                )}
              </Link>
            ))}
          </div>
          <PaginationControls page={page} totalPages={totalPages} totalItems={totalItems} from={from} to={to} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
