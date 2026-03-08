import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="text-xl font-bold">
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-primary)" }}>
            Brand
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {["Recursos", "Preços", "Sobre", "Blog"].map((item) => (
            <a key={item} href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {item}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm">Entrar</Button>
          <Button size="sm" className="rounded-lg">Comece grátis</Button>
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-6 space-y-4">
          {["Recursos", "Preços", "Sobre", "Blog"].map((item) => (
            <a key={item} href="#" className="block text-sm text-muted-foreground hover:text-foreground">
              {item}
            </a>
          ))}
          <div className="pt-4 flex flex-col gap-2">
            <Button variant="outline" className="w-full">Entrar</Button>
            <Button className="w-full">Comece grátis</Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
