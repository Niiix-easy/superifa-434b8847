const Footer = () => {
  const links = {
    Produto: ["Recursos", "Preços", "Integrações", "Changelog"],
    Empresa: ["Sobre", "Blog", "Carreiras", "Contato"],
    Legal: ["Privacidade", "Termos", "Cookies"],
  };

  return (
    <footer className="border-t border-border py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="text-2xl font-bold mb-4">
              <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
                Brand
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Construa algo extraordinário com a plataforma mais completa do mercado.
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
          © {new Date().getFullYear()} Brand. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
