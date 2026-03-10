import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!name || !email || !password) { setMsg("Preencha todos os campos."); return; }
    if (password.length < 6) { setMsg("Senha deve ter ao menos 6 caracteres."); return; }
    setLoading(true); setMsg("");
    const { error } = await register(name, email, password);
    setLoading(false);
    if (error) { setMsg(error); return; }
    setSuccess(true);
    setMsg("✅ Conta criada! Verifique seu e-mail para confirmar o cadastro.");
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
          <div className="text-4xl mb-2">👤</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Criar conta</h1>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="grid gap-3"
        >
          {[
            { label: "Nome", value: name, set: setName, type: "text", placeholder: "Seu nome completo" },
            { label: "E-mail", value: email, set: setEmail, type: "email", placeholder: "seu@email.com" },
            { label: "Senha", value: password, set: setPassword, type: "password", placeholder: "Mínimo 6 caracteres" },
          ].map(f => (
            <div key={f.label}>
              <label className="text-xs text-muted-foreground font-medium">{f.label}</label>
              <input type={f.type} value={f.value} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
            </div>
          ))}
          {msg && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className={`${success ? "bg-primary/10 border-primary/20 text-primary" : "bg-destructive/10 border-destructive/20 text-destructive"} border px-4 py-3 rounded-xl text-sm`}>
              {msg}
            </motion.div>
          )}
          <Button onClick={submit} disabled={loading || success}>{loading ? "⟳ Criando..." : "Criar conta"}</Button>
          <div className="text-center text-sm text-muted-foreground">
            Já tem conta? <span className="text-primary cursor-pointer font-medium" onClick={() => navigate("/login")}>Entrar</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
