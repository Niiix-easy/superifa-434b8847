import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useSEO } from "@/hooks/useSEO";

export default function ForgotPasswordPage() {
  useSEO({ title: "Recuperar Senha", description: "Esqueceu sua senha? Solicite a recuperação para voltar a acessar sua conta SuperIfa." });
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email) { setMsg("Informe seu e-mail."); return; }
    setLoading(true); setMsg("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) { setMsg(error.message); return; }
    setSuccess(true);
    setMsg("✅ E-mail de recuperação enviado! Verifique sua caixa de entrada.");
  }

  return (
    <div className="max-w-[400px] mx-auto py-10">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="text-center mb-6"
        >
          <div className="text-4xl mb-2">🔑</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Recuperar senha</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Digite seu e-mail e enviaremos um link para redefinir sua senha.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="grid gap-3"
        >
          <div>
            <label className="text-xs text-muted-foreground font-medium">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu@email.com"
              onKeyDown={e => e.key === "Enter" && submit()}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
            />
          </div>
          {msg && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className={`${success ? "bg-primary/10 border-primary/20 text-primary" : "bg-destructive/10 border-destructive/20 text-destructive"} border px-4 py-3 rounded-xl text-sm`}>
              {msg}
            </motion.div>
          )}
          <Button onClick={submit} disabled={loading || success}>
            {loading ? "⟳ Enviando..." : "Enviar link de recuperação"}
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            Lembrou a senha?{" "}
            <span className="text-primary cursor-pointer font-medium" onClick={() => navigate("/login")}>
              Entrar
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
