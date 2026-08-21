import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUserDisputes } from "@/hooks/useSupabaseQuery";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";

export default function SupportPage() {
  useSEO({ title: "Suporte", description: "Central de atendimento SuperIfa. Entre em contato conosco para tirar dúvidas ou resolver problemas." });
  const { user } = useAuth();
  const { data: disputes } = useUserDisputes(user?.id);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("normal");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !subject.trim() || !description.trim()) return;
    setSubmitting(true);
    const { error } = await supabase.from("disputes").insert({
      user_id: user.id,
      subject: subject.trim(),
      description: description.trim(),
      priority,
    });
    setSubmitting(false);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "✅ Reclamação enviada", description: "Responderemos em breve." });
    setSubject(""); setDescription(""); setPriority("normal"); setShowForm(false);
    queryClient.invalidateQueries({ queryKey: ["user_disputes"] });
  }

  const statusLabel = (s: string) => s === "open" ? "🔴 Aberta" : s === "in_progress" ? "🟡 Em Análise" : "🟢 Resolvida";
  const statusColor = (s: string) => s === "open" ? "text-destructive bg-destructive/10 border-destructive/25" : s === "in_progress" ? "text-[hsl(var(--gold,43_96%_56%))] bg-[hsla(43,96%,56%,0.1)] border-[hsla(43,96%,56%,0.25)]" : "text-[hsl(var(--green,160_74%_41%))] bg-[hsla(160,74%,41%,0.1)] border-[hsla(160,74%,41%,0.25)]";

  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">💬 Suporte</h1>

      <div className="bg-card border border-border rounded-2xl p-5 mb-5">
        <p className="text-muted-foreground leading-relaxed mb-4">Entre em contato conosco pelos canais abaixo:</p>
        <div className="bg-secondary border border-border rounded-xl p-4 flex gap-3 items-center">
          <span className="text-2xl">📧</span>
          <div>
            <div className="font-bold text-sm">E-mail</div>
            <a href="mailto:neersoftwarebr@gmail.com" className="text-primary text-sm hover:underline">neersoftwarebr@gmail.com</a>
          </div>
        </div>
      </div>

      {user && (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-['Syne'] font-bold text-base">⚖️ Minhas Mediações</h2>
            <Button size="sm" onClick={() => setShowForm(!showForm)}>
              {showForm ? "✕ Fechar" : "➕ Nova Reclamação"}
            </Button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-5 mb-5 space-y-3">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Assunto</label>
                <input value={subject} onChange={e => setSubject(e.target.value)} required placeholder="Ex: Problema com pagamento"
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Descrição</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} required placeholder="Descreva o problema em detalhes..."
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-secondary border border-border text-sm min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Prioridade</label>
                <div className="flex gap-2 mt-1">
                  {[{ id: "low", label: "💤 Baixa" }, { id: "normal", label: "⚡ Normal" }, { id: "high", label: "🔥 Alta" }].map(p => (
                    <button key={p.id} type="button" onClick={() => setPriority(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${priority === p.id ? "bg-primary/15 text-primary border-primary/30" : "bg-secondary text-muted-foreground border-border"}`}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Enviando..." : "📨 Enviar Reclamação"}</Button>
            </form>
          )}

          <div className="space-y-3">
            {(disputes || []).map((d: any) => (
              <div key={d.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-['Syne'] font-bold text-sm">{d.subject}</h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${statusColor(d.status)}`}>{statusLabel(d.status)}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2 whitespace-pre-wrap">{d.description}</p>
                <div className="text-[11px] text-muted-foreground">{new Date(d.created_at).toLocaleDateString("pt-BR")}</div>
                {d.admin_response && (
                  <div className="bg-secondary border border-border rounded-xl p-3 mt-3">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Resposta da Equipe</div>
                    <p className="text-sm whitespace-pre-wrap">{d.admin_response}</p>
                  </div>
                )}
              </div>
            ))}
            {(!disputes || disputes.length === 0) && !showForm && (
              <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground text-sm">
                Você ainda não abriu nenhuma mediação
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
