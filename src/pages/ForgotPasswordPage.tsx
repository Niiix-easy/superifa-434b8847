import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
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
      <div className="bg-card border border-border rounded-2xl p-6 fade-in">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🔑</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Recuperar senha</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Digite seu e-mail e enviaremos um link para redefinir sua senha.
          </p>
        </div>
        <div className="grid gap-3">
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
            <div className={`${success ? "bg-primary/10 border-primary/20 text-primary" : "bg-destructive/10 border-destructive/20 text-destructive"} border px-4 py-3 rounded-xl text-sm`}>
              {msg}
            </div>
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
        </div>
      </div>
    </div>
  );
}
