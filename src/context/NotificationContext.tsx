import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  read: boolean;
  createdAt: Date;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, "id" | "read" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const { user } = useAuth();

  const addNotification = useCallback((n: Omit<AppNotification, "id" | "read" | "createdAt">) => {
    const newNotif: AppNotification = {
      ...n,
      id: crypto.randomUUID(),
      read: false,
      createdAt: new Date(),
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 50));

    // Also show browser push notification if permission granted
    if ("Notification" in window && Notification.permission === "granted" && "serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification(n.title, {
          body: n.message,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
        });
      }).catch(() => {});
    }
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Request notification permission when user logs in
  useEffect(() => {
    if (!user) return;
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [user]);

  // Auto-notify when platform operating hours begin
  useEffect(() => {
    if (!user) return;

    let notifiedForToday = false;

    const checkOperatingHours = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value");
      const map: Record<string, any> = {};
      (data || []).forEach((r: any) => { map[r.key] = r.value; });

      const opStart = Number(map.operating_hours_start ?? 0);
      const opEnd = Number(map.operating_hours_end ?? 24);
      const hasCustomHours = !(opStart === 0 && opEnd === 24);
      if (!hasCustomHours) return;

      const now = new Date();
      const currentHour = now.getHours() + now.getMinutes() / 60;
      const isOpen = opStart < opEnd
        ? currentHour >= opStart && currentHour < opEnd
        : currentHour >= opStart || currentHour < opEnd;

      // Notify when we transition into open hours (within first 2 minutes of opening)
      const minutesSinceOpen = (currentHour - opStart) * 60;
      if (isOpen && minutesSinceOpen >= 0 && minutesSinceOpen < 2 && !notifiedForToday) {
        notifiedForToday = true;
        addNotification({
          title: "🟢 Plataforma aberta!",
          message: `As compras estão disponíveis até às ${String(Math.floor(opEnd)).padStart(2, "0")}:${String(Math.round((opEnd % 1) * 60)).padStart(2, "0")}. Aproveite!`,
          type: "info",
        });
      }

      // Reset flag when outside hours
      if (!isOpen) {
        notifiedForToday = false;
      }
    };

    checkOperatingHours();
    const interval = setInterval(checkOperatingHours, 30_000); // Check every 30s
    return () => clearInterval(interval);
  }, [user, addNotification]);

  // Listen to order status changes in realtime
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('order-notifications')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newStatus = payload.new?.status;
          const oldStatus = payload.old?.status;
          if (newStatus !== oldStatus) {
            if (newStatus === 'paid') {
              addNotification({
                title: "✅ Pagamento confirmado!",
                message: `Seu pedido #${String(payload.new.id).slice(0, 8)} foi pago. Seus números estão registrados!`,
                type: "success",
              });
            } else if (newStatus === 'expired') {
              addNotification({
                title: "⏰ Pedido expirado",
                message: `Seu pedido #${String(payload.new.id).slice(0, 8)} expirou por falta de pagamento.`,
                type: "warning",
              });
            }
          }
        }
      )
      .subscribe();

    // Listen to payout status changes
    const payoutChannel = supabase
      .channel('payout-notifications')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'commission_payouts',
        },
        async (payload) => {
          const newStatus = payload.new?.status;
          const oldStatus = payload.old?.status;
          if (newStatus === oldStatus) return;
          // Check if this payout belongs to the current user's affiliate
          const { data: aff } = await supabase.from("affiliates").select("user_id").eq("id", payload.new.affiliate_id).maybeSingle();
          if (aff?.user_id !== user.id) return;
          
          if (newStatus === "paid") {
            addNotification({
              title: "💸 Saque aprovado!",
              message: `Seu saque de R$ ${Number(payload.new.amount).toFixed(2)} foi aprovado e enviado para seu PIX.`,
              type: "success",
            });
          } else if (newStatus === "rejected") {
            addNotification({
              title: "❌ Saque recusado",
              message: `Seu saque de R$ ${Number(payload.new.amount).toFixed(2)} foi recusado pelo administrador.`,
              type: "error",
            });
          }
        }
      )
      .subscribe();

    // Listen to new payout requests (for admins)
    const payoutRequestChannel = supabase
      .channel('payout-request-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'commission_payouts',
        },
        async (payload) => {
          // Check if current user is admin
          const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
          if (!role) return;
          addNotification({
            title: "💰 Novo saque solicitado!",
            message: `Um afiliado solicitou saque de R$ ${Number(payload.new.amount).toFixed(2)}.`,
            type: "warning",
          });
        }
      )
      .subscribe();

    // Listen to new campaigns
    const campaignChannel = supabase
      .channel('campaign-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'campaigns',
        },
        (payload) => {
          const campaign = payload.new;
          if (campaign?.status === 'active') {
            addNotification({
              title: "🎯 Nova campanha!",
              message: `"${campaign.title}" está disponível. Participe agora!`,
              type: "info",
            });
          }
        }
      )
      .subscribe();

    // Listen to dispute updates (admin responded)
    const disputeUpdateChannel = supabase
      .channel('dispute-update-notifications')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'disputes',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newStatus = payload.new?.status;
          const oldStatus = payload.old?.status;
          const hasNewResponse = payload.new?.admin_response && payload.new.admin_response !== payload.old?.admin_response;
          if (hasNewResponse) {
            addNotification({
              title: "💬 Resposta na sua mediação",
              message: `A equipe respondeu: "${String(payload.new.admin_response).slice(0, 80)}..."`,
              type: "info",
            });
          }
          if (newStatus !== oldStatus && newStatus === "resolved") {
            addNotification({
              title: "✅ Mediação resolvida",
              message: `Sua reclamação "${payload.new.subject}" foi marcada como resolvida.`,
              type: "success",
            });
          }
        }
      )
      .subscribe();

    // Listen to new disputes (for admins)
    const disputeNewChannel = supabase
      .channel('dispute-new-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'disputes',
        },
        async (payload) => {
          const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
          if (!role) return;
          addNotification({
            title: "⚖️ Nova mediação aberta",
            message: `"${payload.new.subject}" — prioridade ${payload.new.priority === "high" ? "alta" : payload.new.priority === "normal" ? "normal" : "baixa"}.`,
            type: "warning",
          });
        }
      )
      .subscribe();

    // Listen to abuse logs (for admins)
    const abuseChannel = supabase
      .channel('abuse-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'spin_abuse_logs',
        },
        async (payload) => {
          const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
          if (!role) return;
          const eventType = payload.new.event_type;
          const userId = String(payload.new.user_id).slice(0, 8);
          if (eventType === "rate_limited") {
            addNotification({
              title: "⚡ Rate limit atingido",
              message: `Usuário ${userId}… tentou girar além do limite permitido.`,
              type: "warning",
            });
          } else if (eventType === "unauthorized") {
            addNotification({
              title: "🔒 Tentativa não autorizada",
              message: `Acesso não autorizado à roleta detectado (${userId}…).`,
              type: "error",
            });
          } else {
            addNotification({
              title: "🚨 Evento de abuso",
              message: `Tipo: ${eventType} — usuário ${userId}…`,
              type: "warning",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(payoutChannel);
      supabase.removeChannel(payoutRequestChannel);
      supabase.removeChannel(campaignChannel);
      supabase.removeChannel(disputeUpdateChannel);
      supabase.removeChannel(disputeNewChannel);
      supabase.removeChannel(abuseChannel);
    };
  }, [user, addNotification]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
