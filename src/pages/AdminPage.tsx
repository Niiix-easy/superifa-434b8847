import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useCampaigns, usePixAccounts } from "@/hooks/useSupabaseQuery";
import { formatCurrency } from "@/lib/mockData";
import { Button } from "@/components/ui/button";

const ADMIN_NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { group: "Campanhas" },
  { id: "campaigns", label: "Campanhas", icon: "🎯" },
  { group: "Configurações" },
  { id: "pix", label: "Contas PIX", icon: "💚" },
];

export default function AdminPage() {
  const { user, profile, isAdmin, isReady, logout } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState("dashboard");

  if (!isReady) return <div className="text-center py-16 text-muted-foreground">Carregando...</div>;

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[400px] mx-auto py-10 px-4">
        <div className="bg-card border border-border rounded-2xl p-6 fade-in">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🔐</div>
            <h1 className="font-['Syne'] font-extrabold text-xl">Painel Admin</h1>
            <p className="text-muted-foreground text-xs mt-1">
              {!user ? "Faça login com uma conta de administrador" : "Você não tem permissão de administrador."}
            </p>
          </div>
          {!user && (
            <Button className="w-full" onClick={() => navigate("/login")}>Fazer login</Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-0 min-h-[calc(100vh-60px)]">
      <aside className="hidden md:flex w-[220px] min-h-full bg-card border-r border-border p-4 flex-col gap-1 shrink-0">
        <div className="px-3 pb-3 mb-2 border-b border-border">
          <div className="font-['Syne'] font-extrabold text-sm text-primary">⚙️ Admin Panel</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{profile?.name || user.email}</div>
        </div>
        {ADMIN_NAV.map((item, i) => {
          if ('group' in item) return <div key={i} className="text-[10px] font-bold text-muted-foreground px-3 pt-3 pb-1 uppercase tracking-widest">{item.group}</div>;
          return (
            <button key={item.id} onClick={() => setSection(item.id!)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium w-full text-left transition-all ${section === item.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <span>{item.icon}</span> {item.label}
            </button>
          );
        })}
        <div className="flex-1" />
        <button onClick={async () => { await logout(); navigate("/"); }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-secondary transition-all w-full text-left mt-4">
          🚪 Sair
        </button>
      </aside>

      <div className="flex-1 p-6 overflow-auto">
        {section === "dashboard" && <AdminDashboard />}
        {section === "campaigns" && <AdminCampaigns />}
        {section === "pix" && <AdminPix />}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { data: campaigns } = useCampaigns();
  
  const stats = [
    { value: String(campaigns?.filter(c => c.status === "active").length || 0), label: "Campanhas ativas", icon: "🎯", color: "text-primary" },
    { value: "R$ 1.200", label: "Receita total", icon: "💰", color: "text-[hsl(var(--green))]" },
    { value: "175", label: "Pedidos", icon: "🛒", color: "text-[hsl(var(--gold))]" },
    { value: "42", label: "Usuários", icon: "👤", color: "text-muted-foreground" },
  ];

  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">📊 Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-baseline gap-2">
              <span className={`font-['Syne'] font-extrabold text-2xl ${s.color}`}>{s.value}</span>
              <span className="text-base">{s.icon}</span>
            </div>
            <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Campanha</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Preço</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Meta</th>
            </tr>
          </thead>
          <tbody>
            {campaigns?.map(c => (
              <tr key={c.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3"><strong>{c.title}</strong><div className="text-[11px] text-muted-foreground">{c.slug}</div></td>
                <td className="px-3.5 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">● {c.status === 'active' ? 'Ativo' : c.status}</span></td>
                <td className="px-3.5 py-3">{formatCurrency(c.price_per_ticket)}</td>
                <td className="px-3.5 py-3">{c.meta_numeros.toLocaleString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminCampaigns() {
  const { data: campaigns } = useCampaigns();
  
  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">Campanhas</h1>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Título / Slug</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Preço</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Meta</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Fechamento</th>
            </tr>
          </thead>
          <tbody>
            {campaigns?.map(c => (
              <tr key={c.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3"><strong>{c.title}</strong><div className="text-[11px] text-muted-foreground">/campanhas/{c.slug}</div></td>
                <td className="px-3.5 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">{c.status === 'active' ? 'Ativo' : c.status}</span></td>
                <td className="px-3.5 py-3">{formatCurrency(c.price_per_ticket)}</td>
                <td className="px-3.5 py-3">{(c.meta_numeros || 0).toLocaleString("pt-BR")}</td>
                <td className="px-3.5 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/15 text-primary border border-primary/25">{c.close_mode}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminPix() {
  const { data: pixAccounts } = usePixAccounts();

  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">Contas PIX 💚</h1>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full border-collapse">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Rótulo</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Banco</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Chave PIX</th>
              <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {pixAccounts?.map((a) => (
              <tr key={a.id} className="border-t border-border hover:bg-secondary/50">
                <td className="px-3.5 py-3">
                  <strong>{a.label}</strong>
                  {a.is_default && <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)] ml-2">PADRÃO</span>}
                </td>
                <td className="px-3.5 py-3 text-sm">{a.bank_name}</td>
                <td className="px-3.5 py-3 font-mono text-xs">{a.pix_key}</td>
                <td className="px-3.5 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${a.is_active ? "bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]" : "bg-destructive/15 text-destructive border border-destructive/25"}`}>
                    {a.is_active ? "Ativa" : "Inativa"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
