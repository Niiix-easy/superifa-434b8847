
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCampaignBySlug(slug: string) {
  return useQuery({
    queryKey: ["campaign", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
}

export function useAnnouncements() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAnnouncementBySlug(slug: string) {
  return useQuery({
    queryKey: ["announcement", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
}

export function useWinners() {
  return useQuery({
    queryKey: ["winners"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("winners")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function usePixAccounts() {
  return useQuery({
    queryKey: ["pix_accounts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pix_accounts")
        .select("*")
        .eq("is_active", true);
      if (error) throw error;
      return data;
    },
  });
}

export function useOrders(userId: string | undefined) {
  return useQuery({
    queryKey: ["orders", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useAllOrders() {
  return useQuery({
    queryKey: ["all_orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCoupons() {
  return useQuery({
    queryKey: ["coupons"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useNumberReservations(campaignId: string) {
  return useQuery({
    queryKey: ["reservations", campaignId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("number_reservations")
        .select("*")
        .eq("campaign_id", campaignId);
      if (error) throw error;
      return data;
    },
    enabled: !!campaignId,
  });
}

export function useAllAffiliates() {
  return useQuery({
    queryKey: ["all_affiliates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("affiliates")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useOrdersByCampaign(campaignId: string) {
  return useQuery({
    queryKey: ["orders_campaign", campaignId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("campaign_id", campaignId)
        .eq("status", "paid")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!campaignId,
  });
}

export function useAllDisputes() {
  return useQuery({
    queryKey: ["all_disputes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("disputes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useUserDisputes(userId: string | undefined) {
  return useQuery({
    queryKey: ["user_disputes", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("disputes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export interface AuditLogFilters {
  table_name?: string;
  action?: string;
  changed_by?: string;
  record_id?: string;
  page: number;
  pageSize: number;
  startDate?: Date;
  endDate?: Date;
}

export function useAuditLogs(filters: AuditLogFilters = { page: 1, pageSize: 20 }) {
  return useQuery({
    queryKey: ["audit_logs", filters],
    queryFn: async () => {
      let query = supabase
        .from("audit_logs" as any)
        .select("*", { count: "exact" });

      if (filters.table_name) query = query.eq("table_name", filters.table_name);
      if (filters.action) query = query.eq("action", filters.action);
      if (filters.changed_by) query = query.eq("changed_by", filters.changed_by);
      if (filters.record_id) query = query.eq("record_id", filters.record_id);
      if (filters.startDate) query = query.gte("created_at", filters.startDate.toISOString());
      if (filters.endDate) query = query.lte("created_at", filters.endDate.toISOString());

      if (filters.page === -1) {
        const { data, error, count } = await query
          .order("created_at", { ascending: false });
        if (error) throw error;
        return { data: data as any[], count: count || 0 };
      }

      const from = (filters.page - 1) * filters.pageSize;
      const to = from + filters.pageSize - 1;

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data: data as any[], count: count || 0 };
    },
  });
}

export interface AdminAuditFilters {
  admin_id?: string;
  action_type?: string;
  startDate?: Date;
  endDate?: Date;
  page: number;
  pageSize: number;
}

export function useAdminAuditActions(filters: AdminAuditFilters = { page: 1, pageSize: 20 }) {
  return useQuery({
    queryKey: ["admin_audit_actions", filters],
    queryFn: async () => {
      let query = supabase
        .from("admin_audit_actions" as any)
        .select("*", { count: "exact" });

      if (filters.admin_id) query = query.eq("admin_id", filters.admin_id);
      if (filters.action_type) query = query.eq("action_type", filters.action_type);
      if (filters.startDate) query = query.gte("created_at", filters.startDate.toISOString());
      if (filters.endDate) query = query.lte("created_at", filters.endDate.toISOString());

      if (filters.page === -1) {
        const { data, error, count } = await query
          .order("created_at", { ascending: false });
        if (error) throw error;
        return { data: data as any[], count: count || 0 };
      }

      const from = (filters.page - 1) * filters.pageSize;
      const to = from + filters.pageSize - 1;

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { data: data as any[], count: count || 0 };
    },
  });
}
