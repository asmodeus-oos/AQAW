/**
 * AQA Database Types
 * Generated from Supabase schema
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          website_url: string | null;
          social_links: Json;
          is_verified: boolean;
          visibility: string;
          notification_settings: Json;
          theme_preferences: Json;
          privacy_settings: Json;
          created_at: string;
          updated_at: string;
          \n          subscription_tier?: string | null;
          subscription_status?: string | null;
          stripe_customer_id?: string | null;
          custom_domain?: string | null;
        };
        Insert: {
          id: string;
          username: string;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          website_url?: string | null;
          social_links?: Json;
          is_verified?: boolean;
          visibility?: string;
          notification_settings?: Json;
          theme_preferences?: Json;
          privacy_settings?: Json;
          created_at?: string;
          updated_at?: string;
          \n          subscription_tier?: string | null;
          subscription_status?: string | null;
          stripe_customer_id?: string | null;
          custom_domain?: string | null;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          website_url?: string | null;
          social_links?: Json;
          is_verified?: boolean;
          visibility?: string;
          notification_settings?: Json;
          theme_preferences?: Json;
          privacy_settings?: Json;
          created_at?: string;
          updated_at?: string;
          \n          subscription_tier?: string | null;
          subscription_status?: string | null;
          stripe_customer_id?: string | null;
          custom_domain?: string | null;
        };
      };

      questions: {
        Row: {
          id: string;
          receiver_id: string;
          sender_id: string | null;
          message: string;
          message_hash: string;
          \n          sender_hash?: string | null;
          ai_sentiment_score?: Json | null;
          is_flagged?: boolean | null;
          flagged_reason?: string | null;
          status: string;
          category: string;
          ai_moderation_result: Json | null;
          tags: string[];
          metadata: Json;
          reply_count: number;
          is_read: boolean;
          read_at: string | null;
          replied_at: string | null;
          archived_at: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          receiver_id: string;
          sender_id?: string | null;
          message: string;
          message_hash: string;
          \n          sender_hash?: string | null;
          ai_sentiment_score?: Json | null;
          is_flagged?: boolean | null;
          flagged_reason?: string | null;
          status?: string;
          category?: string;
          ai_moderation_result?: Json | null;
          tags?: string[];
          metadata?: Json;
          reply_count?: number;
          is_read?: boolean;
          read_at?: string | null;
          replied_at?: string | null;
          archived_at?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          receiver_id?: string;
          sender_id?: string | null;
          message?: string;
          message_hash?: string;
          \n          sender_hash?: string | null;
          ai_sentiment_score?: Json | null;
          is_flagged?: boolean | null;
          flagged_reason?: string | null;
          status?: string;
          category?: string;
          ai_moderation_result?: Json | null;
          tags?: string[];
          metadata?: Json;
          reply_count?: number;
          is_read?: boolean;
          read_at?: string | null;
          replied_at?: string | null;
          archived_at?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      replies: {
        Row: {
          id: string;
          question_id: string;
          reply: string;
          \n          media_url?: string | null;
          text_overlay_coords?: Json | null;
          background_theme_id?: string | null;
          is_pinned: boolean;
          is_draft: boolean;
          visibility: string;
          edit_history: Json;
          like_count: number;
          comment_count: number;
          created_at: string;
          updated_at: string;
          published_at: string | null;
        };
        Insert: {
          id?: string;
          question_id: string;
          reply: string;
          \n          media_url?: string | null;
          text_overlay_coords?: Json | null;
          background_theme_id?: string | null;
          is_pinned?: boolean;
          is_draft?: boolean;
          visibility?: string;
          edit_history?: Json;
          like_count?: number;
          comment_count?: number;
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
        };
        Update: {
          id?: string;
          question_id?: string;
          reply?: string;
          \n          media_url?: string | null;
          text_overlay_coords?: Json | null;
          background_theme_id?: string | null;
          is_pinned?: boolean;
          is_draft?: boolean;
          visibility?: string;
          edit_history?: Json;
          like_count?: number;
          comment_count?: number;
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
        };
      };

      
      reports: {
        Row: {
          id: string;
          question_id: string;
          reporter_id: string;
          reason: string;
          status: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          question_id: string;
          reporter_id: string;
          reason: string;
          status?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          question_id?: string;
          reporter_id?: string;
          reason?: string;
          status?: string | null;
          created_at?: string | null;
        };
      };

      blocks: {
        Row: {
          id: string;
          blocker_id: string;
          blocked_hash: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          blocker_id: string;
          blocked_hash: string;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          blocker_id?: string;
          blocked_hash?: string;
          created_at?: string | null;
        };
      };

analytics: {
        Row: {
          id: string;
          user_id: string;
          profile_views: number;
          questions_received: number;
          answers_posted: number;
          engagement_rate: number;
          monthly_stats: Json;
          daily_stats: Json;
          category_breakdown: Json;
          traffic_sources: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          profile_views?: number;
          questions_received?: number;
          answers_posted?: number;
          engagement_rate?: number;
          monthly_stats?: Json;
          daily_stats?: Json;
          category_breakdown?: Json;
          traffic_sources?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          profile_views?: number;
          questions_received?: number;
          answers_posted?: number;
          engagement_rate?: number;
          monthly_stats?: Json;
          daily_stats?: Json;
          category_breakdown?: Json;
          traffic_sources?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };

      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          category: string;
          title: string | null;
          body: string | null;
          data: Json;
          priority: string;
          is_read: boolean;
          read_at: string | null;
          action_url: string | null;
          expires_at: string | null;
          action_taken: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          category?: string;
          title?: string | null;
          body?: string | null;
          data?: Json;
          priority?: string;
          is_read?: boolean;
          read_at?: string | null;
          action_url?: string | null;
          expires_at?: string | null;
          action_taken?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          category?: string;
          title?: string | null;
          body?: string | null;
          data?: Json;
          priority?: string;
          is_read?: boolean;
          read_at?: string | null;
          action_url?: string | null;
          expires_at?: string | null;
          action_taken?: string | null;
          created_at?: string;
        };
      };

      question_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          icon: string | null;
          color: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          icon?: string | null;
          color?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          icon?: string | null;
          color?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
      };

      user_settings: {
        Row: {
          user_id: string;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };

      sessions: {
        Row: {
          id: string;
          user_id: string;
          session_token: string;
          ip_address: string | null;
          user_agent: string | null;
          is_current: boolean;
          is_active: boolean;
          created_at: string;
          last_activity: string;
          expires_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          session_token: string;
          ip_address?: string | null;
          user_agent?: string | null;
          is_current?: boolean;
          is_active?: boolean;
          created_at?: string;
          last_activity?: string;
          expires_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          session_token?: string;
          ip_address?: string | null;
          user_agent?: string | null;
          is_current?: boolean;
          is_active?: boolean;
          created_at?: string;
          last_activity?: string;
          expires_at?: string | null;
        };
      };

      rate_limits: {
        Row: {
          id: string;
          ip_address: string;
          endpoint: string;
          request_count: number;
          window_start: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          ip_address: string;
          endpoint: string;
          request_count?: number;
          window_start?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          ip_address?: string;
          endpoint?: string;
          request_count?: number;
          window_start?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      user_questions_view: {
        Row: {
          id: string | null;
          receiver_id: string | null;
          sender_id: string | null;
          message: string | null;
          message_hash: string | null;
          is_anonymous: boolean | null;
          status: string | null;
          category: string | null;
          ai_moderation_result: Json | null;
          tags: string[] | null;
          metadata: Json | null;
          reply_count: number | null;
          is_read: boolean | null;
          read_at: string | null;
          replied_at: string | null;
          archived_at: string | null;
          deleted_at: string | null;
          created_at: string | null;
          updated_at: string | null;
          receiver_name: string | null;
          receiver_username: string | null;
          receiver_avatar: string | null;
          reply_id: string | null;
          reply: string | null;
          reply_created_at: string | null;
          is_pinned: boolean | null;
        };
      };
      user_analytics_summary: {
        Row: {
          user_id: string | null;
          username: string | null;
          display_name: string | null;
          profile_views: number | null;
          questions_received: number | null;
          answers_posted: number | null;
          engagement_rate: number | null;
        };
      };
    };
    Functions: {
      handle_updated_at: {
        Args: {};
        Returns: unknown;
      };
      handle_new_user: {
        Args: {};
        Returns: unknown;
      };
      handle_new_question: {
        Args: {};
        Returns: unknown;
      };
      handle_new_reply: {
        Args: {};
        Returns: unknown;
      };
      update_question_reply_count: {
        Args: {};
        Returns: unknown;
      };
      archive_old_questions: {
        Args: {
          days_to_keep: number;
        };
        Returns: void;
      };
      purge_archived_data: {
        Args: {
          days_to_keep: number;
        };
        Returns: void;
      };
      increment_analytics: {
        Args: {
          p_user_id: string;
          p_field: string;
          p_amount: number;
        };
        Returns: void;
      };
    };
    Enums: {
      notification_priority: 'low' | 'normal' | 'high' | 'urgent';
      notification_type: 'new_question' | 'new_reply' | 'system' | 'update' | 'reminder';
      visibility: 'public' | 'private' | 'authenticated';
      reply_visibility: 'public' | 'private' | 'unlisted';
    };
  };
}
