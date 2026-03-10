import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Listen for the PASSWORD_RECOVERY event from the auth redirect
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
      }
    });

    // Also check if we already have a session (user clicked the link)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function submit() {
    if (!password || !confirm) { setMsg("Preencha todos os campos."); return; }
    if (password.length < 6) { setMsg("A senha deve ter ao menos 6 caracteres."); return; }
    if (password !== confirm) { setMsg("As senhas não coincidem."); return; }

    setLoading(true); setMsg("");
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) { setMsg(error.message); return; }
    setSuccess(true);
    setMsg("✅ Senha alterada com sucesso!");
    setTimeout(() => navigate("/"), 2000);
  }

  if (!ready) {
    return (
      <div className="max-w-[400px] mx-auto py-10">
        <div className="bg-card border border-border rounded-2xl p-6 fade-in text-center">
          <div className="text-4xl mb-4">⏳</div>
          <h1 className="font-['Syne'] font-extrabold text-xl mb-2">Verificando...</h1>
          <p className="text-sm text-muted-foreground">
            Aguarde enquanto validamos seu link de recuperação.
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            Se esta página não carregar, o link pode ter expirado.{" "}
            <span className="text-primary cursor-pointer font-medium" onClick={() => navigate("/forgot-password")}>
              Solicitar novo link
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[400px] mx-auto py-10">
      <div className="bg-card border border-border rounded-2xl p-6 fade-in">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🔐</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Nova senha</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Digite sua nova senha abaixo.
          </p>
        </div>
        <div className="grid gap-3">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Nova senha</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Confirmar senha</label>
            <input
              type="password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repita a senha"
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
            {loading ? "⟳ Salvando..." : "Salvar nova senha"}
          </Button>
        </div>
      </div>
    </div>
  );
}
