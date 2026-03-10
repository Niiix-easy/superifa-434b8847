import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Ticket } from "lucide-react";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundImage: "var(--gradient-primary)" }}>
            <Ticket className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
            SuperIfa
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {[
            { label: "Rifas", href: "/" },
            { label: "Como funciona", href: "#como-funciona" },
            { label: "Ganhadores", href: "#ganhadores" },
          ].map((item) => (
            <a key={item.label} href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm">Entrar</Button>
          <Button size="sm" className="rounded-xl">Criar Rifa</Button>
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-6 space-y-4">
          <Link to="/" className="block text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>Rifas</Link>
          <a href="#como-funciona" className="block text-sm text-muted-foreground hover:text-foreground">Como funciona</a>
          <a href="#ganhadores" className="block text-sm text-muted-foreground hover:text-foreground">Ganhadores</a>
          <div className="pt-4 flex flex-col gap-2">
            <Button variant="outline" className="w-full">Entrar</Button>
            <Button className="w-full">Criar Rifa</Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
