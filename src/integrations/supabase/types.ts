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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      goals: {
        Row: {
          completed_at: string | null
          created_at: string
          deadline: string
          description: string | null
          id: string
          order_index: number | null
          priority: string | null
          status: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          deadline: string
          description?: string | null
          id?: string
          order_index?: number | null
          priority?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          deadline?: string
          description?: string | null
          id?: string
          order_index?: number | null
          priority?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      habit_completions: {
        Row: {
          completed_date: string
          created_at: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_date: string
          created_at?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_date?: string
          created_at?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          created_at: string
          emoji: string | null
          id: string
          name: string
          order_index: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji?: string | null
          id?: string
          name: string
          order_index?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string | null
          id?: string
          name?: string
          order_index?: number | null
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          attachments: Json | null
          content: string | null
          created_at: string
          date: string
          id: string
          mood: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          attachments?: Json | null
          content?: string | null
          created_at?: string
          date: string
          id?: string
          mood?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attachments?: Json | null
          content?: string | null
          created_at?: string
          date?: string
          id?: string
          mood?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          color: string | null
          content: string | null
          created_at: string
          id: string
          order_index: number | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          content?: string | null
          created_at?: string
          id?: string
          order_index?: number | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          content?: string | null
          created_at?: string
          id?: string
          order_index?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          custom_sections: Json | null
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          custom_sections?: Json | null
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          custom_sections?: Json | null
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      trader_checklists: {
        Row: {
          created_at: string
          date: string
          id: string
          key_levels_marked: boolean
          market_bias_defined: boolean
          max_daily_loss: number | null
          news_checked: boolean
          risk_per_trade: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          key_levels_marked?: boolean
          market_bias_defined?: boolean
          max_daily_loss?: number | null
          news_checked?: boolean
          risk_per_trade?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          key_levels_marked?: boolean
          market_bias_defined?: boolean
          max_daily_loss?: number | null
          news_checked?: boolean
          risk_per_trade?: number | null
          user_id?: string
        }
        Relationships: []
      }
      trader_goals: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          status: string
          target_date: string
          title: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          status?: string
          target_date: string
          title: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          status?: string
          target_date?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      trader_journal: {
        Row: {
          chart_image_url: string | null
          chart_image_urls: Json | null
          created_at: string
          direction: string
          emotion_after: string
          emotion_before: string
          entry_price: number
          id: string
          mistake_notes: string | null
          mistake_tag: string | null
          pair: string
          result: string
          stop_loss: number
          take_profit: number
          trade_date: string
          user_id: string
        }
        Insert: {
          chart_image_url?: string | null
          chart_image_urls?: Json | null
          created_at?: string
          direction: string
          emotion_after: string
          emotion_before: string
          entry_price: number
          id?: string
          mistake_notes?: string | null
          mistake_tag?: string | null
          pair: string
          result: string
          stop_loss: number
          take_profit: number
          trade_date?: string
          user_id: string
        }
        Update: {
          chart_image_url?: string | null
          chart_image_urls?: Json | null
          created_at?: string
          direction?: string
          emotion_after?: string
          emotion_before?: string
          entry_price?: number
          id?: string
          mistake_notes?: string | null
          mistake_tag?: string | null
          pair?: string
          result?: string
          stop_loss?: number
          take_profit?: number
          trade_date?: string
          user_id?: string
        }
        Relationships: []
      }
      trader_notes: {
        Row: {
          content: string | null
          created_at: string
          id: string
          photo_paths: string[]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          photo_paths?: string[]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          photo_paths?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trader_profiles: {
        Row: {
          created_at: string
          experience_level: string | null
          id: string
          preferred_market: string | null
          risk_per_trade: number | null
          trading_style: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          experience_level?: string | null
          id?: string
          preferred_market?: string | null
          risk_per_trade?: number | null
          trading_style?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          experience_level?: string | null
          id?: string
          preferred_market?: string | null
          risk_per_trade?: number | null
          trading_style?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trades: {
        Row: {
          checklist_id: string | null
          created_at: string
          date: string
          discipline_score: number | null
          emotion_after: string
          emotion_before: string
          entry_followed: boolean
          id: string
          improvement: string | null
          is_aplus_setup: boolean | null
          main_mistake: string | null
          result: string
          review_completed: boolean
          risk_percent: number
          risk_reward_ratio: number
          setup_followed: boolean
          stop_loss_used: boolean
          user_id: string
        }
        Insert: {
          checklist_id?: string | null
          created_at?: string
          date?: string
          discipline_score?: number | null
          emotion_after: string
          emotion_before: string
          entry_followed: boolean
          id?: string
          improvement?: string | null
          is_aplus_setup?: boolean | null
          main_mistake?: string | null
          result: string
          review_completed?: boolean
          risk_percent: number
          risk_reward_ratio: number
          setup_followed: boolean
          stop_loss_used: boolean
          user_id: string
        }
        Update: {
          checklist_id?: string | null
          created_at?: string
          date?: string
          discipline_score?: number | null
          emotion_after?: string
          emotion_before?: string
          entry_followed?: boolean
          id?: string
          improvement?: string | null
          is_aplus_setup?: boolean | null
          main_mistake?: string | null
          result?: string
          review_completed?: boolean
          risk_percent?: number
          risk_reward_ratio?: number
          setup_followed?: boolean
          stop_loss_used?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_checklist_id_fkey"
            columns: ["checklist_id"]
            isOneToOne: false
            referencedRelation: "trader_checklists"
            referencedColumns: ["id"]
          },
        ]
      }
      user_interface_settings: {
        Row: {
          animation_level: string
          created_at: string
          dashboard_layout: string
          id: string
          interface_style: string
          theme_mode: string
          updated_at: string
          user_id: string
        }
        Insert: {
          animation_level?: string
          created_at?: string
          dashboard_layout?: string
          id?: string
          interface_style?: string
          theme_mode?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          animation_level?: string
          created_at?: string
          dashboard_layout?: string
          id?: string
          interface_style?: string
          theme_mode?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
