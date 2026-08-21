import { useSEO } from "@/hooks/useSEO";

export default function TermsPage() {
  useSEO({ title: "Termos de Uso", description: "Leia os termos e condições de uso da plataforma SuperIfa. Transparência e segurança em primeiro lugar." });
  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">📜 Termos de Uso</h1>
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-muted-foreground leading-relaxed text-sm">
          Ao participar das campanhas desta plataforma, você concorda com os termos e condições vigentes.
          Os sorteios são realizados de forma transparente e com total conformidade com a legislação brasileira.
          Os prêmios são entregues conforme descrito em cada campanha.
        </p>
      </div>
    </div>
  );
}
