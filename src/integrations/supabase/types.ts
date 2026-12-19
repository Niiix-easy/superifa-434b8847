export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_audit_actions: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          pending_payout: number
          pix_key: string
          total_clicks: number
          total_commission: number
          total_sales: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          pending_payout?: number
          pix_key: string
          total_clicks?: number
          total_commission?: number
          total_sales?: number
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          pending_payout?: number
          pix_key?: string
          total_clicks?: number
          total_commission?: number
          total_sales?: number
          user_id?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          is_pinned: boolean
          is_published: boolean
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          slug: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          slug?: string
          title?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          changed_by: string | null
          created_at: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by?: string | null
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          changed_by?: string | null
          created_at?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      campaign_shares: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          platform: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          platform: string
          user_id?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          platform?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_shares_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          apuracao_final: boolean
          close_mode: string
          closes_at: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          meta_numeros: number
          price_per_ticket: number
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apuracao_final?: boolean
          close_mode?: string
          closes_at?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          meta_numeros?: number
          price_per_ticket?: number
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          apuracao_final?: boolean
          close_mode?: string
          closes_at?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          meta_numeros?: number
          price_per_ticket?: number
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      commission_payouts: {
        Row: {
          affiliate_id: string
          amount: number
          created_at: string
          id: string
          notes: string | null
          paid_at: string | null
          pix_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          pix_key: string
          status?: string
        }
        Update: {
          affiliate_id?: string
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          paid_at?: string | null
          pix_key?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates_public"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          bonus_percent: number
          code: string
          created_at: string
          current_uses: number
          discount_percent: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
        }
        ComputedFields: never
        Insert: {
          bonus_percent?: number
          code: string
          created_at?: string
          current_uses?: number
          discount_percent?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
        }
        Update: {
          bonus_percent?: number
          code?: string
          created_at?: string
          current_uses?: number
          discount_percent?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
        }
        Relationships: []
      }
      disputes: {
        Row: {
          admin_response: string | null
          created_at: string
          description: string
          id: string
          order_id: string | null
          priority: string
          resolved_at: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          created_at?: string
          description: string
          id?: string
          order_id?: string | null
          priority?: string
          resolved_at?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          description?: string
          id?: string
          order_id?: string | null
          priority?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      number_reservations: {
        Row: {
          campaign_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          numbers: number[]
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          numbers?: number[]
        }
        Update: {
          campaign_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          numbers?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "number_reservations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          affiliate_code: string | null
          affiliate_percent: number | null
          bonus_tickets_total: number
          campaign_id: string | null
          coupon_code: string | null
          created_at: string
          discount_total: number
          id: string
          purchase_type: string
          quantity_paid: number
          reserved_until: string | null
          status: string
          subtotal: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          affiliate_code?: string | null
          affiliate_percent?: number | null
          bonus_tickets_total?: number
          campaign_id?: string | null
          coupon_code?: string | null
          created_at?: string
          discount_total?: number
          id?: string
          purchase_type?: string
          quantity_paid?: number
          reserved_until?: string | null
          status?: string
          subtotal?: number
          total?: number
          user_id: string
        }
        Update: {
          affiliate_code?: string | null
          affiliate_percent?: number | null
          bonus_tickets_total?: number
          campaign_id?: string | null
          coupon_code?: string | null
          created_at?: string
          discount_total?: number
          id?: string
          purchase_type?: string
          quantity_paid?: number
          reserved_until?: string | null
          status?: string
          subtotal?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      pix_accounts: {
        Row: {
          bank_name: string
          campaign_id: string | null
          created_at: string
          holder_document: string | null
          holder_name: string | null
          id: string
          is_active: boolean
          is_default: boolean
          label: string
          pix_key: string
          pix_key_type: string
        }
        ComputedFields: never
        Insert: {
          bank_name: string
          campaign_id?: string | null
          created_at?: string
          holder_document?: string | null
          holder_name?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label: string
          pix_key: string
          pix_key_type?: string
        }
        Update: {
          bank_name?: string
          campaign_id?: string | null
          created_at?: string
          holder_document?: string | null
          holder_name?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string
          pix_key?: string
          pix_key_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "pix_accounts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          onboarding_completed: boolean | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          onboarding_completed?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          onboarding_completed?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      spin_abuse_logs: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          event_type: string
          id: string
          ip_address: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          ip_address?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          ip_address?: string | null
          user_id?: string
        }
        Relationships: []
      }
      spin_credits: {
        Row: {
          blocked_until: string | null
          campaign_id: string | null
          created_at: string
          credits: number
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_until?: string | null
          campaign_id?: string | null
          created_at?: string
          credits?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blocked_until?: string | null
          campaign_id?: string | null
          created_at?: string
          credits?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spin_credits_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      spin_prizes: {
        Row: {
          color: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          type: string
          value: NonNullable<Json>
          weight: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          type?: string
          value?: NonNullable<Json>
          weight?: number
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          type?: string
          value?: NonNullable<Json>
          weight?: number
        }
        Relationships: []
      }
      spin_results: {
        Row: {
          campaign_id: string | null
          created_at: string
          id: string
          prize_id: string | null
          prize_label: string
          prize_type: string
          prize_value: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          prize_id?: string | null
          prize_label: string
          prize_type: string
          prize_value?: NonNullable<Json>
          user_id: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          prize_id?: string | null
          prize_label?: string
          prize_type?: string
          prize_value?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spin_results_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spin_results_prize_id_fkey"
            columns: ["prize_id"]
            isOneToOne: false
            referencedRelation: "spin_prizes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      winners: {
        Row: {
          campaign: string
          created_at: string
          date: string
          id: string
          is_published: boolean
          name: string
          prize: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          created_at?: string
          date: string
          id?: string
          is_published?: boolean
          name: string
          prize: string
        }
        Update: {
          campaign?: string
          created_at?: string
          date?: string
          id?: string
          is_published?: boolean
          name?: string
          prize?: string
        }
        Relationships: []
      }
    }
    Views: {
      affiliates_public: {
        Row: {
          code: string | null
          id: string | null
          is_active: boolean | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          id?: string | null
          is_active?: boolean | null
        }
        Update: {
          code?: string | null
          id?: string | null
          is_active?: boolean | null
        }
        Relationships: []
      }
      number_reservations_public: {
        Row: {
          campaign_id: string | null
          created_at: string | null
          id: string | null
          numbers: number[] | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string | null
          id?: string | null
          numbers?: number[] | null
        }
        Update: {
          campaign_id?: string | null
          created_at?: string | null
          id?: string | null
          numbers?: number[] | null
        }
        Relationships: [
          {
            foreignKeyName: "number_reservations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      pix_accounts_public: {
        Row: {
          bank_name: string | null
          campaign_id: string | null
          id: string | null
          is_default: boolean | null
          label: string | null
          pix_key_type: string | null
        }
        ComputedFields: never
        Insert: {
          bank_name?: string | null
          campaign_id?: string | null
          id?: string | null
          is_default?: boolean | null
          label?: string | null
          pix_key_type?: string | null
        }
        Update: {
          bank_name?: string | null
          campaign_id?: string | null
          id?: string | null
          is_default?: boolean | null
          label?: string | null
          pix_key_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pix_accounts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_public: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          id: string | null
          name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string | null
          name?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          id?: string | null
          name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      spin_results_public: {
        Row: {
          created_at: string | null
          id: string | null
          prize_id: string | null
          prize_label: string | null
          prize_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          prize_id?: string | null
          prize_label?: string | null
          prize_type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          prize_id?: string | null
          prize_label?: string | null
          prize_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "spin_results_prize_id_fkey"
            columns: ["prize_id"]
            isOneToOne: false
            referencedRelation: "spin_prizes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_rpc_accessibility: {
        Args: Record<PropertyKey, never>
        Returns: {
          is_accessible: boolean
          rpc_name: string
        }[]
      }
      execute_spin: { Args: { p_user_id: string }; Returns: Json }
      get_campaign_share_count: {
        Args: { p_campaign_id: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_affiliate_clicks: {
        Args: { affiliate_code: string }
        Returns: undefined
      }
      lookup_coupon: { Args: { p_code: string }; Returns: Json }
      use_spin_credit: { Args: { p_user_id: string }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
