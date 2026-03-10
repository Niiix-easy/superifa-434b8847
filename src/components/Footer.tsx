import { Ticket } from "lucide-react";

const Footer = () => {
  const links = {
    Plataforma: ["Rifas ativas", "Como funciona", "Ganhadores", "Criar rifa"],
    Suporte: ["FAQ", "Contato", "WhatsApp", "Regras"],
    Legal: ["Privacidade", "Termos de uso", "Regulamento"],
  };

  return (
    <footer className="border-t border-border py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundImage: "var(--gradient-primary)" }}>
                <Ticket className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
                SuperIfa
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              A plataforma mais confiável para rifas online. Prêmios incríveis, sorteios transparentes.
            </p>
          </div>
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="font-semibold text-sm mb-4">{category}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} SuperIfa. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
