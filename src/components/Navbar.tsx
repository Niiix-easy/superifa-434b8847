import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Menu, X, Ticket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { label: "Campanhas", href: "/campanhas" },
  { label: "Comunicados", href: "/comunicados" },
  { label: "Ganhadores", href: "/ganhadores" },
  { label: "Afiliados", href: "/afiliados" },
  { label: "Suporte", href: "/suporte" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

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

        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to="/meus-titulos">
                <Button variant="ghost" size="sm">🎫 Meus Títulos</Button>
              </Link>
              <span className="text-xs text-muted-foreground">{profile?.name || user.email}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>Sair</Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost" size="sm">Entrar</Button></Link>
              <Link to="/register"><Button size="sm" className="rounded-xl">Cadastrar</Button></Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-6 space-y-4">
          {NAV_LINKS.map((item) => (
            <Link key={item.label} to={item.href} className="block text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <div className="pt-4 flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/meus-titulos" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">🎫 Meus Títulos</Button>
                </Link>
                <Button className="w-full" onClick={() => { handleLogout(); setOpen(false); }}>Sair</Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Entrar</Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Cadastrar</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
