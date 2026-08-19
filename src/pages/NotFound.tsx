import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="text-center space-y-6 max-w-md mx-auto px-6 py-12 bg-card border border-border rounded-3xl shadow-xl fade-in">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
          <span className="text-5xl">🔍</span>
        </div>
        <h1 className="text-5xl font-extrabold font-['Syne'] bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">404</h1>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Página não encontrada</h2>
          <p className="text-muted-foreground">O endereço que você tentou acessar não existe ou foi movido.</p>
        </div>
        <a href="/" className="inline-block">
          <button className="px-8 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20">
            Voltar para o Início
          </button>
        </a>
      </div>
    </div>
  );
};

export default NotFound;
