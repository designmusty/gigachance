// ---------------------------------------------------------------------
// Supabase schema types — hand-written to match supabase/migrations/*.
// Compatible with @supabase/supabase-js v2.x (GenericTable requires
// Relationships; GenericSchema requires Views).
// Regenerate after schema changes: npm run db:types
// ---------------------------------------------------------------------

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ChanceFrequency = "once" | "daily" | "weekly" | "yearly" | "per_event";
export type GameDifficulty = "easy" | "medium" | "hard";
export type DrawType = "weekly" | "monthly" | "special";
export type DrawStatus = "open" | "drawn" | "approved" | "announced" | "closed";
export type CampaignAudience = "all" | "registered";
export type CampaignStatus = "draft" | "scheduled" | "active" | "ended";

export interface Database {
  public: {
    // Required by GenericSchema — no views in this project.
    Views: Record<string, never>;

    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          instagram_handle: string | null;
          birthday: string | null;
          referral_code: string;
          referred_by: string | null;
          is_admin: boolean;
          is_blocked: boolean;
          consent_privacy: boolean;
          consent_at: string | null;
          email_marketing: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          instagram_handle?: string | null;
          birthday?: string | null;
          consent_privacy?: boolean;
          email_marketing?: boolean;
        };
        Update: {
          display_name?: string | null;
          instagram_handle?: string | null;
          birthday?: string | null;
          consent_privacy?: boolean;
          email_marketing?: boolean;
        };
        Relationships: never[];
      };

      chance_actions: {
        Row: {
          code: string;
          label_fr: string;
          amount: number;
          frequency: ChanceFrequency;
          is_active: boolean;
          sort_order: number;
        };
        Insert: {
          code: string;
          label_fr: string;
          amount: number;
          frequency: ChanceFrequency;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          label_fr?: string;
          amount?: number;
          frequency?: ChanceFrequency;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: never[];
      };

      chances: {
        Row: {
          id: string;
          user_id: string;
          action_code: string;
          amount: number;
          dedup_key: string;
          metadata: Json;
          earned_at: string;
        };
        Insert: never;  // write only via award_chance() RPC
        Update: never;
        Relationships: never[];
      };

      games: {
        Row: {
          id: number;
          slug: string;
          name_fr: string;
          description_fr: string;
          difficulty_note_fr: string;
          difficulty: GameDifficulty;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: number;
          slug: string;
          name_fr: string;
          description_fr: string;
          difficulty_note_fr: string;
          difficulty?: GameDifficulty;
          is_active?: boolean;
        };
        Update: {
          slug?: string;
          name_fr?: string;
          description_fr?: string;
          difficulty_note_fr?: string;
          difficulty?: GameDifficulty;
          is_active?: boolean;
        };
        Relationships: never[];
      };

      game_schedule: {
        Row: {
          id: string;
          week_start: string;
          game_id: number;
          is_manual_override: boolean;
          campaign_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          week_start: string;
          game_id: number;
          is_manual_override?: boolean;
          campaign_id?: string | null;
        };
        Update: {
          game_id?: number;
          is_manual_override?: boolean;
          campaign_id?: string | null;
        };
        Relationships: never[];
      };

      game_plays: {
        Row: {
          id: string;
          user_id: string;
          game_id: number;
          week_start: string;
          score: number;
          duration_seconds: number | null;
          completed: boolean;
          played_at: string;
        };
        Insert: {
          user_id: string;
          game_id: number;
          week_start: string;
          score?: number;
          duration_seconds?: number | null;
          completed?: boolean;
        };
        Update: {
          score?: number;
          duration_seconds?: number | null;
          completed?: boolean;
        };
        Relationships: never[];
      };

      draws: {
        Row: {
          id: string;
          type: DrawType;
          title_fr: string;
          prize_fr: string;
          prize_value_chf: number | null;
          period_start: string;
          period_end: string;
          status: DrawStatus;
          winner_user_id: string | null;
          drawn_at: string | null;
          approved_by: string | null;
          approved_at: string | null;
          announced_at: string | null;
          delivered: boolean;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          type: DrawType;
          title_fr: string;
          prize_fr: string;
          prize_value_chf?: number | null;
          period_start: string;
          period_end: string;
          status?: DrawStatus;
        };
        Update: {
          title_fr?: string;
          prize_fr?: string;
          prize_value_chf?: number | null;
          status?: DrawStatus;
          announced_at?: string | null;
          delivered?: boolean;
          delivered_at?: string | null;
        };
        Relationships: never[];
      };

      coupons: {
        Row: {
          id: string;
          code: string;
          user_id: string;
          draw_id: string | null;
          reward_fr: string;
          expires_at: string;
          is_used: boolean;
          used_at: string | null;
          reminder_sent: boolean;
          created_at: string;
        };
        Insert: never; // issued via approve_draw() RPC
        Update: { reminder_sent?: boolean };
        Relationships: never[];
      };

      campaigns: {
        Row: {
          id: string;
          name_fr: string;
          description_fr: string | null;
          starts_at: string;
          ends_at: string;
          game_id: number | null;
          reward_fr: string | null;
          audience: CampaignAudience;
          status: CampaignStatus;
          special_day_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name_fr: string;
          description_fr?: string | null;
          starts_at: string;
          ends_at: string;
          game_id?: number | null;
          reward_fr?: string | null;
          audience?: CampaignAudience;
          status?: CampaignStatus;
          special_day_id?: string | null;
          created_by?: string | null;
        };
        Update: {
          name_fr?: string;
          description_fr?: string | null;
          starts_at?: string;
          ends_at?: string;
          game_id?: number | null;
          reward_fr?: string | null;
          audience?: CampaignAudience;
          status?: CampaignStatus;
        };
        Relationships: never[];
      };

      special_days: {
        Row: {
          id: string;
          label_fr: string;
          occasion_fr: string;
          suggestion_fr: string;
          month: number | null;
          day: number | null;
          is_movable: boolean;
          movable_note: string | null;
          reminder_lead_days: number;
          is_active: boolean;
          sort_order: number;
        };
        Insert: {
          label_fr: string;
          occasion_fr: string;
          suggestion_fr: string;
          month?: number | null;
          day?: number | null;
          is_movable?: boolean;
          movable_note?: string | null;
          reminder_lead_days?: number;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          label_fr?: string;
          occasion_fr?: string;
          suggestion_fr?: string;
          is_active?: boolean;
          reminder_lead_days?: number;
        };
        Relationships: never[];
      };

      rewards: {
        Row: {
          id: string;
          period: string;
          title_fr: string;
          description_fr: string | null;
          value_chf: number | null;
          image_url: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          period: string;
          title_fr: string;
          description_fr?: string | null;
          value_chf?: number | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          period?: string;
          title_fr?: string;
          description_fr?: string | null;
          value_chf?: number | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: never[];
      };

      app_settings: {
        Row: { key: string; value: Json; updated_at: string };
        Insert: { key: string; value: Json };
        Update: { value?: Json };
        Relationships: never[];
      };

      mail_templates: {
        Row: { key: string; subject_fr: string; body_fr: string; updated_at: string };
        Insert: { key: string; subject_fr: string; body_fr: string };
        Update: { subject_fr?: string; body_fr?: string };
        Relationships: never[];
      };

      mail_log: {
        Row: {
          id: string;
          user_id: string | null;
          to_email: string;
          template_key: string | null;
          subject: string;
          status: string;
          provider_id: string | null;
          error: string | null;
          created_at: string;
          sent_at: string | null;
        };
        Insert: {
          user_id?: string | null;
          to_email: string;
          template_key?: string | null;
          subject: string;
          status?: string;
          provider_id?: string | null;
          error?: string | null;
          sent_at?: string | null;
        };
        Update: {
          status?: string;
          provider_id?: string | null;
          error?: string | null;
          sent_at?: string | null;
        };
        Relationships: never[];
      };

      referrals: {
        Row: { id: string; referrer_id: string; referred_id: string; created_at: string };
        Insert: never; // created via claim_referral() RPC
        Update: never;
        Relationships: never[];
      };

      visits: {
        Row: {
          id: string;
          user_id: string | null;
          session_id: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          path: string | null;
          created_at: string;
        };
        Insert: {
          user_id?: string | null;
          session_id?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          path?: string | null;
        };
        Update: never;
        Relationships: never[];
      };

      surveys: {
        Row: { id: string; title_fr: string; is_active: boolean; created_at: string };
        Insert: { title_fr: string; is_active?: boolean };
        Update: { title_fr?: string; is_active?: boolean };
        Relationships: never[];
      };

      survey_responses: {
        Row: { id: string; survey_id: string; user_id: string; answers: Json; created_at: string };
        Insert: { survey_id: string; user_id: string; answers?: Json };
        Update: never;
        Relationships: never[];
      };

      reviews: {
        Row: { id: string; user_id: string; rating: number | null; comment_fr: string | null; created_at: string };
        Insert: { user_id: string; rating?: number | null; comment_fr?: string | null };
        Update: never;
        Relationships: never[];
      };
    };

    Functions: {
      admin_top_users: {
        Args: { p_limit?: number };
        Returns: {
          user_id: string;
          display_name: string | null;
          email: string;
          total_chances: number;
        }[];
      };
      admin_game_stats: {
        Args: { p_from: string; p_limit?: number };
        Returns: {
          game_id: number;
          game_name: string;
          plays: number;
          completions: number;
          avg_score: number | null;
        }[];
      };
      admin_utm_stats: {
        Args: { p_from: string; p_limit?: number };
        Returns: {
          utm_source: string;
          visit_count: number;
        }[];
      };
      admin_draw_stats: {
        Args: Record<string, never>;
        Returns: {
          status: string;
          cnt: number;
        }[];
      };
      award_chance: {
        Args: {
          p_action_code: string;
          p_dedup_suffix?: string | null;
          p_metadata?: Json;
        };
        Returns: {
          id: string;
          user_id: string;
          action_code: string;
          amount: number;
          dedup_key: string;
          metadata: Json;
          earned_at: string;
        } | null;
      };
      claim_referral: {
        Args: { p_referral_code: string };
        Returns: undefined;
      };
      perform_draw: {
        Args: { p_draw_id: string };
        Returns: string;
      };
      approve_draw: {
        Args: { p_draw_id: string; p_valid_days?: number | null };
        Returns: {
          id: string;
          code: string;
          user_id: string;
          draw_id: string | null;
          reward_fr: string;
          expires_at: string;
          is_used: boolean;
          used_at: string | null;
          reminder_sent: boolean;
          created_at: string;
        };
      };
      redeem_coupon: {
        Args: { p_code: string };
        Returns: {
          id: string;
          code: string;
          user_id: string;
          draw_id: string | null;
          reward_fr: string;
          expires_at: string;
          is_used: boolean;
          used_at: string | null;
          reminder_sent: boolean;
          created_at: string;
        };
      };
      next_game_for_week: {
        Args: { p_week_start: string };
        Returns: number;
      };
      get_leaderboard: {
        Args: { p_game_id: number; p_week_start: string; p_limit?: number };
        Returns: {
          rank: number;       // DB returns bigint, arrives as JS number via JSON
          display_name: string;
          score: number;
          played_at: string;
        }[];
      };
      user_chance_total: {
        Args: { p_user_id: string; p_from?: string; p_to?: string };
        Returns: number;
      };
      upcoming_special_days: {
        Args: { p_within_days?: number };
        Returns: {
          id: string;
          label_fr: string;
          suggestion_fr: string;
          next_date: string;
          days_until: number;
        }[];
      };
      get_public_settings: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };

    Enums: {
      chance_frequency: ChanceFrequency;
      game_difficulty: GameDifficulty;
      draw_type: DrawType;
      draw_status: DrawStatus;
      campaign_audience: CampaignAudience;
      campaign_status: CampaignStatus;
    };
  };
}
