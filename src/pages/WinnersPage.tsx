import { useWinners } from "@/hooks/useSupabaseQuery";
import { usePagination } from "@/hooks/usePagination";
import PaginationControls from "@/components/PaginationControls";
import { useSEO } from "@/hooks/useSEO";

export default function WinnersPage() {
  const { data: winners, isLoading } = useWinners();
  const { paginated, page, setPage, totalPages, totalItems, from, to } = usePagination(winners || [], { perPage: 10 });

  useSEO({ 
    title: page > 1 ? `Ganhadores (Página ${page})` : "Ganhadores", 
    description: "Confira a lista de ganhadores dos sorteios da SuperIfa. Resultados transparentes e prêmios entregues.",
    canonical: page > 1 ? `https://superifa.lovable.app/ganhadores?page=${page}` : "https://superifa.lovable.app/ganhadores",
    jsonLD: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Ganhadores SuperIfa",
      "description": "Lista de ganhadores de prêmios",
      "numberOfItems": winners?.length || 0,
      "itemListElement": paginated?.map((w, index) => ({
        "@type": "ListItem",
        "position": (page - 1) * 10 + index + 1,
        "item": {
          "@type": "Person",
          "name": w.name,
          "award": w.prize,
          "description": `Ganhador da campanha ${w.campaign}`
        }
      }))
    }
  });

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h1 className="font-['Syne'] font-extrabold text-xl">🏆 Ganhadores</h1>
        <p className="text-sm text-muted-foreground mt-1">Histórico de sorteios realizados</p>
      </div>
      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando...</div>
      ) : (
        <>
          <div className="grid gap-3">
            {paginated.map((w, i) => (
              <div key={w.id} className="bg-card border border-border rounded-2xl p-4 flex gap-4 items-center fade-in" style={{ animationDelay: `${i * 0.06}s` }}>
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
              </div>
            ))}
          </div>
          <PaginationControls page={page} totalPages={totalPages} totalItems={totalItems} from={from} to={to} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
