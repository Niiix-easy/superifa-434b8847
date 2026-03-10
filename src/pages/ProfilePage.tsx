import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/mockData";
import { useOrders } from "@/hooks/useSupabaseQuery";

export default function ProfilePage() {
  const { user, profile, logout } = useAuth();
  const { toast } = useToast();
  const { data: orders } = useOrders(user?.id);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.name) setName(profile.name);
  }, [profile]);

  if (!user) return (
    <div className="bg-card border border-border rounded-2xl p-12 text-center fade-in">
      <div className="text-5xl mb-4">🔐</div>
      <h2 className="font-['Syne'] font-extrabold text-xl mb-2">Faça login para ver seu perfil</h2>
      <div className="flex gap-3 justify-center mt-6">
        <Link to="/login"><Button>Entrar</Button></Link>
        <Link to="/register"><Button variant="secondary">Criar conta</Button></Link>
      </div>
    </div>
  );

  const initials = (profile?.name || user.email || "U").slice(0, 2).toUpperCase();
  const paidOrders = orders?.filter(o => o.status === "paid") || [];
  const totalSpent = paidOrders.reduce((s, o) => s + Number(o.total), 0);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ name: name.trim() })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "✅ Perfil atualizado!" });
    }
  };

  return (
    <div className="fade-in max-w-lg mx-auto">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-6">👤 Meu Perfil</h1>

      {/* Avatar & Info */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-16 h-16">
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-['Syne'] font-extrabold text-lg">{profile?.name || "Usuário"}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Nome</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1.5" />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user.email || ""} disabled className="mt-1.5 opacity-60" />
          </div>
          <Button onClick={handleSave} disabled={saving || !name.trim()} className="w-full">
            {saving ? "Salvando..." : "💾 Salvar alterações"}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Pedidos", value: orders?.length || 0, icon: "📋" },
          { label: "Pagos", value: paidOrders.length, icon: "✅" },
          { label: "Investido", value: `R$ ${totalSpent.toFixed(0)}`, icon: "💰" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="font-['Syne'] font-extrabold text-lg">{s.value}</div>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <Link to="/meus-titulos" className="block">
          <Button variant="outline" className="w-full">🎫 Meus Títulos</Button>
        </Link>
        <Button variant="destructive" className="w-full" onClick={logout}>Sair da conta</Button>
      </div>
    </div>
  );
}
