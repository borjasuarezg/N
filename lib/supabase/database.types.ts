import type { DeliveryType, OrderStatus } from "@/lib/types";

export type Database = {
  public: {
    Tables: {
      menu_items: {
        Row: {
          id: string;
          name: string;
          category: string;
          price: number;
          is_available: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: string;
          price: number;
          is_available?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string;
          price?: number;
          is_available?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: number;
          customer_name: string;
          customer_phone: string;
          items_summary: string;
          total_price: number;
          delivery_type: DeliveryType;
          delivery_address: string;
          status: OrderStatus;
          transcript: string;
          recording_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_number?: number;
          customer_name?: string;
          customer_phone?: string;
          items_summary?: string;
          total_price?: number;
          delivery_type?: DeliveryType;
          delivery_address?: string;
          status?: OrderStatus;
          transcript?: string;
          recording_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_number?: number;
          customer_name?: string;
          customer_phone?: string;
          items_summary?: string;
          total_price?: number;
          delivery_type?: DeliveryType;
          delivery_address?: string;
          status?: OrderStatus;
          transcript?: string;
          recording_url?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
