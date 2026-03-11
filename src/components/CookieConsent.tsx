import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Cookie, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const COOKIE_KEY = "superifa_cookie_consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_KEY);
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(COOKIE_KEY, "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(COOKIE_KEY, "declined");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg"
        >
          <div className="relative bg-card border border-border rounded-2xl p-5 shadow-xl">
            <button
              onClick={decline}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundImage: "var(--gradient-primary)" }}>
                <Cookie className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="font-['Syne'] font-bold text-sm">🍪 Cookies & Privacidade</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Utilizamos cookies essenciais para manter sua sessão e garantir o funcionamento da plataforma.
                  Ao continuar navegando, você concorda com nossa{" "}
                  <Link to="/privacidade" className="text-primary underline hover:no-underline">
                    Política de Privacidade
                  </Link>.
                </p>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={accept} className="text-xs h-8 px-4">
                    Aceitar
                  </Button>
                  <Button size="sm" variant="outline" onClick={decline} className="text-xs h-8 px-4">
                    Recusar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
