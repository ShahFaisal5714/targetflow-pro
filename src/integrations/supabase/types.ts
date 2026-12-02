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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      backup_history: {
        Row: {
          backup_type: string
          company_id: string | null
          company_name: string | null
          content: string | null
          created_at: string
          filename: string
          format: string
          id: string
          record_count: number
          size_bytes: number
          status: string
          tables_included: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backup_type?: string
          company_id?: string | null
          company_name?: string | null
          content?: string | null
          created_at?: string
          filename: string
          format?: string
          id?: string
          record_count?: number
          size_bytes?: number
          status?: string
          tables_included?: string[]
          user_id: string
        }
        Update: {
          backup_type?: string
          company_id?: string | null
          company_name?: string | null
          content?: string | null
          created_at?: string
          filename?: string
          format?: string
          id?: string
          record_count?: number
          size_bytes?: number
          status?: string
          tables_included?: string[]
          user_id?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          id: string
          is_default: boolean
          logo_url: string | null
          name: string
          phone: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_default?: boolean
          logo_url?: string | null
          name: string
          phone?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_default?: boolean
          logo_url?: string | null
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      custom_invoice_terms: {
        Row: {
          category: string
          created_at: string
          id: string
          text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          company_id: string | null
          contact_person: string | null
          created_at: string
          credit_limit: number
          email: string | null
          id: string
          name: string
          notes: string | null
          payment_terms: string | null
          phone: string | null
          trn: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          company_id?: string | null
          contact_person?: string | null
          created_at?: string
          credit_limit?: number
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          payment_terms?: string | null
          phone?: string | null
          trn?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          company_id?: string | null
          contact_person?: string | null
          created_at?: string
          credit_limit?: number
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          payment_terms?: string | null
          phone?: string | null
          trn?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      delivery_orders: {
        Row: {
          company_id: string | null
          created_at: string
          delivery_date: string | null
          delivery_number: string
          id: string
          items: NonNullable<Json>
          notes: string | null
          project_id: string | null
          sales_order_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          delivery_date?: string | null
          delivery_number: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          project_id?: string | null
          sales_order_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          delivery_date?: string | null
          delivery_number?: string
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          project_id?: string | null
          sales_order_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_orders_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      document_email_history: {
        Row: {
          created_at: string
          document_id: string
          document_number: string
          document_type: string
          error_message: string | null
          id: string
          recipient_email: string
          sent_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          document_number: string
          document_type: string
          error_message?: string | null
          id?: string
          recipient_email: string
          sent_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          document_number?: string
          document_type?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          sent_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          client_name: string
          company_id: string | null
          created_at: string
          delivery_order_id: string | null
          due_date: string | null
          id: string
          invoice_number: string
          items: NonNullable<Json>
          notes: string | null
          paid_amount: number
          project_id: string | null
          sales_order_id: string | null
          status: string
          subtotal: number
          tax_amount: number
          tax_rate: number
          terms_conditions: string[] | null
          total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_name: string
          company_id?: string | null
          created_at?: string
          delivery_order_id?: string | null
          due_date?: string | null
          id?: string
          invoice_number: string
          items?: NonNullable<Json>
          notes?: string | null
          paid_amount?: number
          project_id?: string | null
          sales_order_id?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          terms_conditions?: string[] | null
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          client_name?: string
          company_id?: string | null
          created_at?: string
          delivery_order_id?: string | null
          due_date?: string | null
          id?: string
          invoice_number?: string
          items?: NonNullable<Json>
          notes?: string | null
          paid_amount?: number
          project_id?: string | null
          sales_order_id?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          terms_conditions?: string[] | null
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_delivery_order_id_fkey"
            columns: ["delivery_order_id"]
            isOneToOne: false
            referencedRelation: "delivery_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_sales_order_id_fkey"
            columns: ["sales_order_id"]
            isOneToOne: false
            referencedRelation: "sales_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          color: string | null
          company_id: string | null
          cost: number
          created_at: string
          description: string | null
          id: string
          name: string
          price: number
          reorder_level: number
          sku: string
          stock_quantity: number
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          color?: string | null
          company_id?: string | null
          cost?: number
          created_at?: string
          description?: string | null
          id?: string
          name: string
          price?: number
          reorder_level?: number
          sku: string
          stock_quantity?: number
          unit?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          color?: string | null
          company_id?: string | null
          cost?: number
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          price?: number
          reorder_level?: number
          sku?: string
          stock_quantity?: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      proforma_invoices: {
        Row: {
          client_name: string
          company_id: string | null
          created_at: string
          id: string
          items: Json | null
          notes: string | null
          proforma_number: string
          project_id: string | null
          quotation_id: string | null
          status: string | null
          subtotal: number | null
          tax_amount: number | null
          tax_rate: number | null
          total: number | null
          updated_at: string
          user_id: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          client_name: string
          company_id?: string | null
          created_at?: string
          id?: string
          items?: Json | null
          notes?: string | null
          proforma_number: string
          project_id?: string | null
          quotation_id?: string | null
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          total?: number | null
          updated_at?: string
          user_id: string
          valid_until?: string | null
        }
        Update: {
          client_name?: string
          company_id?: string | null
          created_at?: string
          id?: string
          items?: Json | null
          notes?: string | null
          proforma_number?: string
          project_id?: string | null
          quotation_id?: string | null
          status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          total?: number | null
          updated_at?: string
          user_id?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proforma_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoices_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          attn_to: string | null
          buyer_trn: string | null
          category: string
          client: NonNullable<Json>
          client_contact: string | null
          client_email: string | null
          company_id: string | null
          consultant: Json | null
          contractor: NonNullable<Json>
          created_at: string
          developer: Json | null
          id: string
          name: string
          sales_manager: string | null
          sales_manager_contact: string | null
          status: string
          timeline: NonNullable<Json>
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          attn_to?: string | null
          buyer_trn?: string | null
          category: string
          client?: NonNullable<Json>
          client_contact?: string | null
          client_email?: string | null
          company_id?: string | null
          consultant?: Json | null
          contractor?: NonNullable<Json>
          created_at?: string
          developer?: Json | null
          id?: string
          name: string
          sales_manager?: string | null
          sales_manager_contact?: string | null
          status?: string
          timeline?: NonNullable<Json>
          updated_at?: string
          user_id: string
          value?: number
        }
        Update: {
          attn_to?: string | null
          buyer_trn?: string | null
          category?: string
          client?: NonNullable<Json>
          client_contact?: string | null
          client_email?: string | null
          company_id?: string | null
          consultant?: Json | null
          contractor?: NonNullable<Json>
          created_at?: string
          developer?: Json | null
          id?: string
          name?: string
          sales_manager?: string | null
          sales_manager_contact?: string | null
          status?: string
          timeline?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "projects_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      quotations: {
        Row: {
          company_id: string | null
          created_at: string
          customer_id: string | null
          discount: Json | null
          id: string
          items: NonNullable<Json>
          project_id: string | null
          project_name: string
          status: string
          subtotal: number
          tax: Json | null
          total: number
          updated_at: string
          user_id: string
          valid_until: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          customer_id?: string | null
          discount?: Json | null
          id?: string
          items?: NonNullable<Json>
          project_id?: string | null
          project_name: string
          status?: string
          subtotal?: number
          tax?: Json | null
          total?: number
          updated_at?: string
          user_id: string
          valid_until?: string | null
          version?: number
        }
        Update: {
          company_id?: string | null
          created_at?: string
          customer_id?: string | null
          discount?: Json | null
          id?: string
          items?: NonNullable<Json>
          project_id?: string | null
          project_name?: string
          status?: string
          subtotal?: number
          tax?: Json | null
          total?: number
          updated_at?: string
          user_id?: string
          valid_until?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_orders: {
        Row: {
          client_name: string
          company_id: string | null
          created_at: string
          id: string
          items: NonNullable<Json>
          proforma_invoice_id: string | null
          project_id: string | null
          quotation_id: string | null
          sales_order_number: string
          status: string
          subtotal: number
          tax_amount: number
          tax_rate: number
          total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_name: string
          company_id?: string | null
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          proforma_invoice_id?: string | null
          project_id?: string | null
          quotation_id?: string | null
          sales_order_number: string
          status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          client_name?: string
          company_id?: string | null
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          proforma_invoice_id?: string | null
          project_id?: string | null
          quotation_id?: string | null
          sales_order_number?: string
          status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_proforma_invoice_id_fkey"
            columns: ["proforma_invoice_id"]
            isOneToOne: false
            referencedRelation: "proforma_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_orders_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "quotations"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          user_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          user_id: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          user_id?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      short_urls: {
        Row: {
          created_at: string
          document_number: string
          document_type: string
          id: string
          original_url: string
          short_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_number: string
          document_type: string
          id?: string
          original_url: string
          short_code: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_number?: string
          document_type?: string
          id?: string
          original_url?: string
          short_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "sales_manager" | "operations" | "viewer"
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
      app_role: ["admin", "sales_manager", "operations", "viewer"],
    },
  },
} as const
