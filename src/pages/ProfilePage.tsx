import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Camera, KeyRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { Link } from "react-router-dom";
import { useOrders, useCampaigns } from "@/hooks/useSupabaseQuery";
import { formatCurrency } from "@/lib/mockData";

import TransactionHistory from "@/components/profile/TransactionHistory";
import PasswordStrength from "@/components/profile/PasswordStrength";

export default function ProfilePage() {
  useSEO({ title: "Meu Perfil", description: "Gerencie suas informações, segurança e histórico de transações na SuperIfa." });
  const { user, profile, logout } = useAuth();
  const { toast } = useToast();
  const { data: orders } = useOrders(user?.id);
  const { data: campaigns } = useCampaigns();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast({ title: "Senha muito curta", description: "Mínimo 6 caracteres", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Senhas não coincidem", description: "Confirme a nova senha corretamente", variant: "destructive" });
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast({ title: "Erro ao alterar senha", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "✅ Senha alterada com sucesso!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordSection(false);
    }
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

      {/* Change Password */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <button
          onClick={() => setShowPasswordSection(!showPasswordSection)}
          className="flex items-center gap-2 w-full text-left"
        >
          <KeyRound className="w-4 h-4 text-primary" />
          <span className="font-['Syne'] font-extrabold text-base">🔑 Alterar Senha</span>
          <span className="ml-auto text-xs text-muted-foreground">{showPasswordSection ? "▲" : "▼"}</span>
        </button>
        {showPasswordSection && (
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="newPassword">Nova senha</Label>
              <div className="relative mt-1.5">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordStrength password={newPassword} />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
              <div className="relative mt-1.5">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {newPassword && confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-destructive">As senhas não coincidem</p>
            )}
            <Button
              onClick={handleChangePassword}
              disabled={changingPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
              className="w-full"
            >
              {changingPassword ? "Alterando..." : "🔒 Alterar Senha"}
            </Button>
          </div>
        )}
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

      {/* Transaction History with Filters */}
      <TransactionHistory orders={orders} campaigns={campaigns} />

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
