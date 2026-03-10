import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { useOrders, useCampaigns } from "@/hooks/useSupabaseQuery";
import { formatCurrency, formatDate } from "@/lib/mockData";
import { Camera } from "lucide-react";

export default function ProfilePage() {
  const { user, profile, logout } = useAuth();
  const { toast } = useToast();
  const { data: orders } = useOrders(user?.id);
  const { data: campaigns } = useCampaigns();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile?.name) setName(profile.name);
    if (profile?.avatar_url) setAvatarUrl(profile.avatar_url);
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
  const getCampaignTitle = (id: string | null) => campaigns?.find(c => c.id === id)?.title || "—";

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Arquivo muito grande", description: "Máximo 2MB", variant: "destructive" });
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast({ title: "Erro no upload", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

    await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("user_id", user.id);
    setAvatarUrl(publicUrl);
    setUploading(false);
    toast({ title: "✅ Avatar atualizado!" });
  };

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

  const statusBadge = (s: string) => {
    if (s === "paid") return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsla(160,74%,41%,0.15)] text-[hsl(var(--green))] border border-[hsla(160,74%,41%,0.25)]">✅ Pago</span>;
    if (s === "pending") return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsla(38,92%,50%,0.15)] text-[hsl(var(--gold))] border border-[hsla(38,92%,50%,0.25)]">⏳ Pendente</span>;
    return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-destructive/15 text-destructive border border-destructive/25">❌ Expirado</span>;
  };

  return (
    <div className="fade-in max-w-2xl mx-auto">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-6">👤 Meu Perfil</h1>

      {/* Avatar & Info */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative group">
            <Avatar className="w-16 h-16">
              <AvatarImage src={avatarUrl || undefined} />
              <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 flex items-center justify-center bg-background/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="w-5 h-5 text-foreground" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <div className="font-['Syne'] font-extrabold text-lg">{profile?.name || "Usuário"}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
            {uploading && <div className="text-xs text-primary mt-1">Enviando avatar...</div>}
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

      {/* Transaction History */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <h2 className="font-['Syne'] font-extrabold text-base mb-4">📊 Histórico de Transações</h2>
        {!orders || orders.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Nenhuma transação ainda. <Link to="/campanhas" className="text-primary hover:underline">Compre números!</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors">
                <div className="text-2xl shrink-0">
                  {order.status === "paid" ? "💚" : order.status === "pending" ? "🟡" : "🔴"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {getCampaignTitle(order.campaign_id)}
                    </span>
                    {statusBadge(order.status)}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {order.quantity_paid} número{order.quantity_paid !== 1 ? "s" : ""}
                    {order.bonus_tickets_total > 0 && ` + ${order.bonus_tickets_total} bônus`}
                    {order.coupon_code && ` • Cupom: ${order.coupon_code}`}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    #{order.id.slice(0, 8)} • {formatDate(order.created_at)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-['Syne'] font-extrabold text-sm text-primary">{formatCurrency(Number(order.total))}</div>
                  {Number(order.discount_total) > 0 && (
                    <div className="text-[10px] text-[hsl(var(--green))]">-{formatCurrency(Number(order.discount_total))}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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
