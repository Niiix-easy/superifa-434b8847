import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { Button } from "@/components/ui/button";
import { Menu, X, Ticket, Bell, ShieldCheck, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logoImg from "@/assets/logo-superifa.png";
import PlatformStatusBadge from "@/components/PlatformStatusBadge";
import PWAInstallButton from "@/components/PWAInstallButton";

function ThemeToggle() {
  const [dark, setDark] = useState(() => !document.documentElement.classList.contains("light"));

  function toggle() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.add("light");
      localStorage.setItem("theme", "light");
    }
  }

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
      setDark(false);
    }
  }, []);

  return (
    <button onClick={toggle} className="p-2 rounded-xl hover:bg-secondary transition-colors" title={dark ? "Modo claro" : "Modo escuro"}>
      {dark ? <Sun className="w-4 h-4 text-muted-foreground" /> : <Moon className="w-4 h-4 text-muted-foreground" />}
    </button>
  );
}

const NAV_LINKS = [
  { label: "Campanhas", href: "/campanhas" },
  { label: "Roleta", href: "/roleta" },
  { label: "Comunicados", href: "/comunicados" },
  { label: "Ganhadores", href: "/ganhadores" },
  { label: "Afiliados", href: "/afiliados" },
  { label: "Suporte", href: "/suporte" },
];

function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-secondary transition-colors"
      >
        <Bell className="w-4 h-4 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 min-w-[18px] flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold leading-none px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-auto bg-card border border-border rounded-2xl shadow-xl z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="font-['Syne'] font-bold text-sm">🔔 Notificações</span>
              <div className="flex gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[11px] text-primary hover:underline">
                    Marcar lidas
                  </button>
                )}
                {notifications.length > 0 && (
                  <button onClick={() => { clearAll(); setOpen(false); }} className="text-[11px] text-destructive hover:underline">
                    Limpar
                  </button>
                )}
              </div>
            </div>
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                Nenhuma notificação
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.slice(0, 20).map(n => (
                  <button
                    key={n.id}
                    onClick={() => { markAsRead(n.id); }}
                    className={`w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors ${!n.read ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex gap-2 items-start">
                      <span className="text-base mt-0.5 shrink-0">
                        {n.type === "success" ? "✅" : n.type === "warning" ? "⚠️" : n.type === "error" ? "❌" : "ℹ️"}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs">{n.title}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          {n.createdAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center shrink-0">
          <img src={logoImg} alt="SuperIfa" className="h-12 w-auto object-contain" />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <PlatformStatusBadge />
          <ThemeToggle />
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin">
                  <Button variant="outline" size="sm" className="gap-1.5 border-primary/30 text-primary hover:bg-primary/10">
                    <ShieldCheck className="w-3.5 h-3.5" /> Admin
                  </Button>
                </Link>
              )}
              <Link to="/meus-titulos">
                <Button variant="ghost" size="sm">🎫 Meus Títulos</Button>
              </Link>
              <NotificationBell />
              <Link to="/perfil" className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                {profile?.name || user.email}
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>Sair</Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost" size="sm">Entrar</Button></Link>
              <Link to="/register"><Button size="sm" className="rounded-xl">Cadastrar</Button></Link>
              <PWAInstallButton variant="sm" />
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <PlatformStatusBadge />
          <ThemeToggle />
          {user && <NotificationBell />}
          <button onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden border-t border-border bg-background px-4 py-6 space-y-4 overflow-hidden"
          >
            {NAV_LINKS.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={item.href} className="block text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <div className="pt-4 flex flex-col gap-2">
              {user ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setOpen(false)}>
                      <Button variant="outline" className="w-full gap-1.5 border-primary/30 text-primary">
                        <ShieldCheck className="w-3.5 h-3.5" /> Painel Admin
                      </Button>
                    </Link>
                  )}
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
                  <PWAInstallButton className="w-full" />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
