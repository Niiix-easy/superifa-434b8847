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

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(payoutChannel);
      supabase.removeChannel(payoutRequestChannel);
      supabase.removeChannel(campaignChannel);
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
