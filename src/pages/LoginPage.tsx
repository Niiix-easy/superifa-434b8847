import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email || !password) { setMsg("Preencha e-mail e senha."); return; }
    setLoading(true); setMsg("");
    const { error } = await login(email, password);
    setLoading(false);
    if (error) { setMsg(error); return; }
    navigate("/");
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
          <div className="text-4xl mb-2">🔐</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Entrar</h1>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="grid gap-3"
        >
          <div>
            <label className="text-xs text-muted-foreground font-medium">E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com"
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Senha</label>
            <div className="relative mt-1">
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••"
                onKeyDown={e => e.key === "Enter" && submit()}
                className="w-full px-3 py-2.5 pr-10 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {msg && <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl text-sm">{msg}</motion.div>}
          <Button onClick={submit} disabled={loading}>{loading ? "⟳ Entrando..." : "Entrar"}</Button>
          <div className="text-right">
            <span className="text-xs text-primary cursor-pointer font-medium" onClick={() => navigate("/forgot-password")}>Esqueci minha senha</span>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            Não tem conta? <span className="text-primary cursor-pointer font-medium" onClick={() => navigate("/register")}>Cadastre-se</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email || !password) { setMsg("Preencha e-mail e senha."); return; }
    setLoading(true); setMsg("");
    const { error } = await login(email, password);
    setLoading(false);
    if (error) { setMsg(error); return; }
    navigate("/");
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
          <div className="text-4xl mb-2">🔐</div>
          <h1 className="font-['Syne'] font-extrabold text-xl">Entrar</h1>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="grid gap-3"
        >
          <div>
            <label className="text-xs text-muted-foreground font-medium">E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com"
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Senha</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••"
              onKeyDown={e => e.key === "Enter" && submit()}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary" />
          </div>
          {msg && <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl text-sm">{msg}</motion.div>}
          <Button onClick={submit} disabled={loading}>{loading ? "⟳ Entrando..." : "Entrar"}</Button>
          <div className="text-right">
            <span className="text-xs text-primary cursor-pointer font-medium" onClick={() => navigate("/forgot-password")}>Esqueci minha senha</span>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            Não tem conta? <span className="text-primary cursor-pointer font-medium" onClick={() => navigate("/register")}>Cadastre-se</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
