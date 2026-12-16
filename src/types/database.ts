// Generated from the database by Pahun-Admin scripts/gen-types.sh. Don't edit by hand.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string;
          email: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          name?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      alert_state: {
        Row: {
          detail: Json | null;
          key: string;
          last_ok: string | null;
          last_sent: string | null;
        };
        ComputedFields: never;
        Insert: {
          detail?: Json | null;
          key: string;
          last_ok?: string | null;
          last_sent?: string | null;
        };
        Update: {
          detail?: Json | null;
          key?: string;
          last_ok?: string | null;
          last_sent?: string | null;
        };
        Relationships: [];
      };
      app_activity: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'app_activity_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'app_users';
            referencedColumns: ['id'];
          },
        ];
      };
      app_activity_2026_12: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      app_activity_2027_01: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      app_activity_2027_02: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      app_activity_2027_03: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      app_activity_default: {
        Row: {
          day: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          user_id: string;
        };
        Update: {
          day?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      app_errors: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id?: never;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: never;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_errors_2026_12: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id: number;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: number;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_errors_2027_01: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id: number;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: number;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_errors_2027_02: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id: number;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: number;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_errors_2027_03: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id: number;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: number;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_errors_default: {
        Row: {
          at: string;
          details: string | null;
          id: number;
          message: string;
          page: string | null;
          platform: string | null;
          version: string | null;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          details?: string | null;
          id: number;
          message: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Update: {
          at?: string;
          details?: string | null;
          id?: number;
          message?: string;
          page?: string | null;
          platform?: string | null;
          version?: string | null;
        };
        Relationships: [];
      };
      app_users: {
        Row: {
          active_days: number;
          city: string | null;
          created_at: string;
          email: string | null;
          id: string;
          joined_at: string;
          last_active_at: string | null;
          name: string | null;
          orders: number;
          phone: string | null;
          push_opt_in: boolean;
          push_updates: boolean;
          referred_by: string | null;
          role: string;
          search: string | null;
          spend: number;
          state: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active_days?: number;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id: string;
          joined_at?: string;
          last_active_at?: string | null;
          name?: string | null;
          orders?: number;
          phone?: string | null;
          push_opt_in?: boolean;
          push_updates?: boolean;
          referred_by?: string | null;
          role?: string;
          search?: never;
          spend?: number;
          state?: string | null;
          updated_at?: string;
        };
        Update: {
          active_days?: number;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          joined_at?: string;
          last_active_at?: string | null;
          name?: string | null;
          orders?: number;
          phone?: string | null;
          push_opt_in?: boolean;
          push_updates?: boolean;
          referred_by?: string | null;
          role?: string;
          search?: never;
          spend?: number;
          state?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      artisan_accounts: {
        Row: {
          artisan_id: string;
          created_at: string;
          pickup_location: string | null;
          razorpay_account: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          created_at?: string;
          pickup_location?: string | null;
          razorpay_account?: string | null;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string;
          created_at?: string;
          pickup_location?: string | null;
          razorpay_account?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'artisan_accounts_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: true;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
        ];
      };
      artisan_invites: {
        Row: {
          artisan_id: string | null;
          artisan_name: string;
          city: string;
          covers_stay: boolean;
          covers_travel: boolean;
          created_at: string;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          meet_id: string | null;
          note: string;
          patron_id: string | null;
          patron_name: string;
          staff_notes: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          artisan_name: string;
          city: string;
          covers_stay?: boolean;
          covers_travel?: boolean;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          meet_id?: string | null;
          note?: string;
          patron_id?: string | null;
          patron_name?: string;
          staff_notes?: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string | null;
          artisan_name?: string;
          city?: string;
          covers_stay?: boolean;
          covers_travel?: boolean;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          meet_id?: string | null;
          note?: string;
          patron_id?: string | null;
          patron_name?: string;
          staff_notes?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'artisan_invites_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'artisan_invites_meet_id_fkey';
            columns: ['meet_id'];
            isOneToOne: false;
            referencedRelation: 'city_meets';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'artisan_invites_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      artisan_leads: {
        Row: {
          award: string;
          award_year: number | null;
          craft: string;
          created_at: string;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          name: string;
          notes: string;
          source: string;
          state: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          award?: string;
          award_year?: number | null;
          craft?: string;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          name: string;
          notes?: string;
          source?: string;
          state?: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          award?: string;
          award_year?: number | null;
          craft?: string;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          name?: string;
          notes?: string;
          source?: string;
          state?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      artisan_referrals: {
        Row: {
          artisan_id: string | null;
          craft: string;
          created_at: string;
          expires_at: string;
          id: string;
          name: string;
          partner_id: string | null;
          patron_id: string;
          phone_key: string;
          status: string;
          updated_at: string;
          village: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          craft?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          name: string;
          partner_id?: string | null;
          patron_id: string;
          phone_key: string;
          status?: string;
          updated_at?: string;
          village?: string;
        };
        Update: {
          artisan_id?: string | null;
          craft?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          name?: string;
          partner_id?: string | null;
          patron_id?: string;
          phone_key?: string;
          status?: string;
          updated_at?: string;
          village?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'artisan_referrals_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'artisan_referrals_partner_id_fkey';
            columns: ['partner_id'];
            isOneToOne: false;
            referencedRelation: 'partners';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'artisan_referrals_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      artisans: {
        Row: {
          avatar: string | null;
          bio: string | null;
          causes: string[];
          craft: string | null;
          created_at: string;
          followers: number;
          hosts: boolean;
          id: string;
          name: string;
          slug: string;
          state: string | null;
          updated_at: string;
          verified: boolean;
          village: string | null;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          avatar?: string | null;
          bio?: string | null;
          causes?: string[];
          craft?: string | null;
          created_at?: string;
          followers?: number;
          hosts?: boolean;
          id: string;
          name: string;
          slug: string;
          state?: string | null;
          updated_at?: string;
          verified?: boolean;
          village?: string | null;
          visible?: boolean;
        };
        Update: {
          avatar?: string | null;
          bio?: string | null;
          causes?: string[];
          craft?: string | null;
          created_at?: string;
          followers?: number;
          hosts?: boolean;
          id?: string;
          name?: string;
          slug?: string;
          state?: string | null;
          updated_at?: string;
          verified?: boolean;
          village?: string | null;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'artisans_id_fkey';
            columns: ['id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      asks: {
        Row: {
          artisan_id: string;
          created_at: string;
          id: string;
          kind: string;
          note: string | null;
          patron_id: string;
          status: string;
          stay: boolean;
          text: string;
          updated_at: string;
          when_text: string | null;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          created_at?: string;
          id?: string;
          kind: string;
          note?: string | null;
          patron_id: string;
          status?: string;
          stay?: boolean;
          text?: string;
          updated_at?: string;
          when_text?: string | null;
        };
        Update: {
          artisan_id?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          note?: string | null;
          patron_id?: string;
          status?: string;
          stay?: boolean;
          text?: string;
          updated_at?: string;
          when_text?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'asks_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'asks_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      audit_log: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id?: never;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: never;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      audit_log_2026_12: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      audit_log_2027_01: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      audit_log_2027_02: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      audit_log_2027_03: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      audit_log_default: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          id: number;
          new: Json | null;
          old: Json | null;
          row_id: string | null;
          what: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          id: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what: string;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          id?: number;
          new?: Json | null;
          old?: Json | null;
          row_id?: string | null;
          what?: string;
        };
        Relationships: [];
      };
      blocks: {
        Row: {
          blocked: string;
          blocker: string;
          created_at: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          blocked: string;
          blocker: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          blocked?: string;
          blocker?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'blocks_blocked_fkey';
            columns: ['blocked'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blocks_blocker_fkey';
            columns: ['blocker'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      bookings: {
        Row: {
          artisan_id: string | null;
          city: string | null;
          craft: string | null;
          created_at: string;
          fee: number;
          id: string;
          kind: string;
          note: string | null;
          outside_host: string | null;
          patron_name: string | null;
          patron_phone: string | null;
          payment_ref: string | null;
          people: number;
          preferred_date: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          city?: string | null;
          craft?: string | null;
          created_at?: string;
          fee?: number;
          id?: string;
          kind?: string;
          note?: string | null;
          outside_host?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          payment_ref?: string | null;
          people?: number;
          preferred_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string | null;
          city?: string | null;
          craft?: string | null;
          created_at?: string;
          fee?: number;
          id?: string;
          kind?: string;
          note?: string | null;
          outside_host?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          payment_ref?: string | null;
          people?: number;
          preferred_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bookings_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'partners';
            referencedColumns: ['id'];
          },
        ];
      };
      checkouts: {
        Row: {
          amount_paise: number;
          created_at: string;
          id: string;
          idem_key: string;
          patron_uid: string;
          razorpay_order_id: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount_paise: number;
          created_at?: string;
          id?: string;
          idem_key: string;
          patron_uid: string;
          razorpay_order_id?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          amount_paise?: number;
          created_at?: string;
          id?: string;
          idem_key?: string;
          patron_uid?: string;
          razorpay_order_id?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'checkouts_patron_uid_fkey';
            columns: ['patron_uid'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      city_meet_rsvps: {
        Row: {
          created_at: string;
          meet_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          meet_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          meet_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'city_meet_rsvps_meet_id_fkey';
            columns: ['meet_id'];
            isOneToOne: false;
            referencedRelation: 'city_meets';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'city_meet_rsvps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      city_meets: {
        Row: {
          about: string;
          artisan_id: string | null;
          artisan_name: string;
          city: string;
          created_at: string;
          going: number;
          host_id: string | null;
          host_name: string;
          id: string;
          pass_inr: number;
          reminded: boolean;
          seats: number;
          starts_at: string;
          status: string;
          title: string;
          updated_at: string;
          venue: string;
        };
        ComputedFields: never;
        Insert: {
          about?: string;
          artisan_id?: string | null;
          artisan_name?: string;
          city: string;
          created_at?: string;
          going?: number;
          host_id?: string | null;
          host_name?: string;
          id?: string;
          pass_inr?: number;
          reminded?: boolean;
          seats?: number;
          starts_at: string;
          status?: string;
          title: string;
          updated_at?: string;
          venue?: string;
        };
        Update: {
          about?: string;
          artisan_id?: string | null;
          artisan_name?: string;
          city?: string;
          created_at?: string;
          going?: number;
          host_id?: string | null;
          host_name?: string;
          id?: string;
          pass_inr?: number;
          reminded?: boolean;
          seats?: number;
          starts_at?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          venue?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'city_meets_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'city_meets_host_id_fkey';
            columns: ['host_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      class_requests: {
        Row: {
          artisan_id: string | null;
          artisan_name: string;
          booking_days: number;
          city: string;
          class_date: string | null;
          created_at: string;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          notes: string;
          price_inr: number;
          seats: number;
          status: string;
          title: string;
          updated_at: string;
          venue: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          artisan_name?: string;
          booking_days?: number;
          city: string;
          class_date?: string | null;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          notes?: string;
          price_inr?: number;
          seats: number;
          status?: string;
          title: string;
          updated_at?: string;
          venue?: string;
        };
        Update: {
          artisan_id?: string | null;
          artisan_name?: string;
          booking_days?: number;
          city?: string;
          class_date?: string | null;
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          notes?: string;
          price_inr?: number;
          seats?: number;
          status?: string;
          title?: string;
          updated_at?: string;
          venue?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'class_requests_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      commissions: {
        Row: {
          agent_code: string;
          amount: number;
          created_at: string;
          id: string;
          order_id: string | null;
          paid_at: string | null;
          paid_ref: string | null;
          pct: number;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agent_code: string;
          amount: number;
          created_at?: string;
          id?: string;
          order_id?: string | null;
          paid_at?: string | null;
          paid_ref?: string | null;
          pct: number;
          status?: string;
          updated_at?: string;
        };
        Update: {
          agent_code?: string;
          amount?: number;
          created_at?: string;
          id?: string;
          order_id?: string | null;
          paid_at?: string | null;
          paid_ref?: string | null;
          pct?: number;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'commissions_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      connections: {
        Row: {
          created_at: string;
          other: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          other: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          other?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'connections_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      contact_messages: {
        Row: {
          created_at: string;
          email: string | null;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          message: string;
          name: string | null;
          phone: string | null;
          status: string;
          topic: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string | null;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          message: string;
          name?: string | null;
          phone?: string | null;
          status?: string;
          topic?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          message?: string;
          name?: string | null;
          phone?: string | null;
          status?: string;
          topic?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      crafts: {
        Row: {
          created_at: string;
          data: NonNullable<Json>;
          id: string;
          rev: number;
          updated_at: string;
          updated_by: string;
          visibility: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          data: NonNullable<Json>;
          id: string;
          rev?: number;
          updated_at?: string;
          updated_by?: string;
          visibility?: string;
        };
        Update: {
          created_at?: string;
          data?: NonNullable<Json>;
          id?: string;
          rev?: number;
          updated_at?: string;
          updated_by?: string;
          visibility?: string;
        };
        Relationships: [];
      };
      follows: {
        Row: {
          artisan_id: string;
          created_at: string;
          patron_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          created_at?: string;
          patron_id: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string;
          created_at?: string;
          patron_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'follows_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'follows_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      idempotency_keys: {
        Row: {
          body: NonNullable<Json>;
          created_at: string;
          key: string;
          route: string;
          status: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body: NonNullable<Json>;
          created_at?: string;
          key: string;
          route: string;
          status: number;
          user_id: string;
        };
        Update: {
          body?: NonNullable<Json>;
          created_at?: string;
          key?: string;
          route?: string;
          status?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      link_clicks: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'link_clicks_code_fkey';
            columns: ['code'];
            isOneToOne: false;
            referencedRelation: 'share_links';
            referencedColumns: ['code'];
          },
        ];
      };
      link_clicks_2026_12: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [];
      };
      link_clicks_2027_01: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [];
      };
      link_clicks_2027_02: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [];
      };
      link_clicks_2027_03: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [];
      };
      link_clicks_default: {
        Row: {
          at: string;
          code: string;
          counted: boolean;
          day: string;
          visitor: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          code: string;
          counted?: boolean;
          day?: string;
          visitor: string;
        };
        Update: {
          at?: string;
          code?: string;
          counted?: boolean;
          day?: string;
          visitor?: string;
        };
        Relationships: [];
      };
      melas: {
        Row: {
          about: string;
          created_at: string;
          dates_confirmed: boolean;
          ends_on: string | null;
          id: string;
          image: string;
          link: string;
          name: string;
          pahun_artisans: number;
          place: string;
          recurs: string;
          starts_on: string | null;
          state: string;
          updated_at: string;
          updated_by: string | null;
          usual_month: number | null;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          about?: string;
          created_at?: string;
          dates_confirmed?: boolean;
          ends_on?: string | null;
          id?: string;
          image?: string;
          link?: string;
          name: string;
          pahun_artisans?: number;
          place?: string;
          recurs?: string;
          starts_on?: string | null;
          state?: string;
          updated_at?: string;
          updated_by?: string | null;
          usual_month?: number | null;
          visible?: boolean;
        };
        Update: {
          about?: string;
          created_at?: string;
          dates_confirmed?: boolean;
          ends_on?: string | null;
          id?: string;
          image?: string;
          link?: string;
          name?: string;
          pahun_artisans?: number;
          place?: string;
          recurs?: string;
          starts_on?: string | null;
          state?: string;
          updated_at?: string;
          updated_by?: string | null;
          usual_month?: number | null;
          visible?: boolean;
        };
        Relationships: [];
      };
      monthly_numbers: {
        Row: {
          installs: number | null;
          month: string;
          mrr: number | null;
          new_paying: number | null;
          paying: number | null;
          revenue: number | null;
          spend: number | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          installs?: number | null;
          month: string;
          mrr?: number | null;
          new_paying?: number | null;
          paying?: number | null;
          revenue?: number | null;
          spend?: number | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          installs?: number | null;
          month?: string;
          mrr?: number | null;
          new_paying?: number | null;
          paying?: number | null;
          revenue?: number | null;
          spend?: number | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      nps: {
        Row: {
          comment: string | null;
          created_at: string;
          id: string;
          score: number;
          updated_at: string;
          user_id: string | null;
          user_name: string | null;
        };
        ComputedFields: never;
        Insert: {
          comment?: string | null;
          created_at?: string;
          id?: string;
          score: number;
          updated_at?: string;
          user_id?: string | null;
          user_name?: string | null;
        };
        Update: {
          comment?: string | null;
          created_at?: string;
          id?: string;
          score?: number;
          updated_at?: string;
          user_id?: string | null;
          user_name?: string | null;
        };
        Relationships: [];
      };
      ops_cache: {
        Row: {
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      ops_daily_stats: {
        Row: {
          active: number;
          day: string;
          new_users: number;
          orders: number;
          repeat: number;
          total_users: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: number;
          day: string;
          new_users?: number;
          orders?: number;
          repeat?: number;
          total_users?: number;
          updated_at?: string;
        };
        Update: {
          active?: number;
          day?: string;
          new_users?: number;
          orders?: number;
          repeat?: number;
          total_users?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          address: Json | null;
          agent_code: string | null;
          amount: number;
          amount_paise: number | null;
          artisan_id: string | null;
          artisan_name: string | null;
          artisan_paise: number | null;
          artisan_payout: number;
          artisan_uid: string | null;
          checkout_id: string | null;
          city: string | null;
          created_at: string;
          delivered_at: string | null;
          delivery_id: string | null;
          gift: Json | null;
          id: string;
          item: string | null;
          items: NonNullable<Json>;
          note: string | null;
          paid: boolean;
          paid_out_at: string | null;
          patron_id: string | null;
          patron_name: string | null;
          patron_phone: string | null;
          patron_uid: string | null;
          payment_ref: string | null;
          payout_ref: string | null;
          platform_fee: number;
          razorpay_order_id: string | null;
          razorpay_payment_id: string | null;
          released_at: string | null;
          shipment_id: string | null;
          status: string;
          tracking: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address?: Json | null;
          agent_code?: string | null;
          amount?: number;
          amount_paise?: number | null;
          artisan_id?: string | null;
          artisan_name?: string | null;
          artisan_paise?: number | null;
          artisan_payout?: number;
          artisan_uid?: string | null;
          checkout_id?: string | null;
          city?: string | null;
          created_at?: string;
          delivered_at?: string | null;
          delivery_id?: string | null;
          gift?: Json | null;
          id?: string;
          item?: string | null;
          items?: NonNullable<Json>;
          note?: string | null;
          paid?: boolean;
          paid_out_at?: string | null;
          patron_id?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          patron_uid?: string | null;
          payment_ref?: string | null;
          payout_ref?: string | null;
          platform_fee?: number;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          released_at?: string | null;
          shipment_id?: string | null;
          status?: string;
          tracking?: string | null;
          updated_at?: string;
        };
        Update: {
          address?: Json | null;
          agent_code?: string | null;
          amount?: number;
          amount_paise?: number | null;
          artisan_id?: string | null;
          artisan_name?: string | null;
          artisan_paise?: number | null;
          artisan_payout?: number;
          artisan_uid?: string | null;
          checkout_id?: string | null;
          city?: string | null;
          created_at?: string;
          delivered_at?: string | null;
          delivery_id?: string | null;
          gift?: Json | null;
          id?: string;
          item?: string | null;
          items?: NonNullable<Json>;
          note?: string | null;
          paid?: boolean;
          paid_out_at?: string | null;
          patron_id?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          patron_uid?: string | null;
          payment_ref?: string | null;
          payout_ref?: string | null;
          platform_fee?: number;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          released_at?: string | null;
          shipment_id?: string | null;
          status?: string;
          tracking?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'orders_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'partners';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'orders_artisan_uid_fkey';
            columns: ['artisan_uid'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'orders_delivery_id_fkey';
            columns: ['delivery_id'];
            isOneToOne: false;
            referencedRelation: 'partners';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'orders_patron_uid_fkey';
            columns: ['patron_uid'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      partner_events: {
        Row: {
          action: string;
          at: string;
          by: string | null;
          from_status: string | null;
          id: number;
          note: string | null;
          partner_id: string;
          to_status: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          by?: string | null;
          from_status?: string | null;
          id?: never;
          note?: string | null;
          partner_id: string;
          to_status?: string | null;
        };
        Update: {
          action?: string;
          at?: string;
          by?: string | null;
          from_status?: string | null;
          id?: never;
          note?: string | null;
          partner_id?: string;
          to_status?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'partner_events_partner_id_fkey';
            columns: ['partner_id'];
            isOneToOne: false;
            referencedRelation: 'partners';
            referencedColumns: ['id'];
          },
        ];
      };
      partners: {
        Row: {
          about: string | null;
          checks: NonNullable<Json>;
          city: string | null;
          code: string | null;
          created_at: string;
          details: NonNullable<Json>;
          docs: NonNullable<Json>;
          email: string | null;
          id: string;
          name: string;
          note: string | null;
          org: string | null;
          payout: Json | null;
          phone: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          source: string;
          staff_note: string | null;
          state: string | null;
          status: string;
          type: string;
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          about?: string | null;
          checks?: NonNullable<Json>;
          city?: string | null;
          code?: string | null;
          created_at?: string;
          details?: NonNullable<Json>;
          docs?: NonNullable<Json>;
          email?: string | null;
          id?: string;
          name: string;
          note?: string | null;
          org?: string | null;
          payout?: Json | null;
          phone?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          source?: string;
          staff_note?: string | null;
          state?: string | null;
          status?: string;
          type: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          about?: string | null;
          checks?: NonNullable<Json>;
          city?: string | null;
          code?: string | null;
          created_at?: string;
          details?: NonNullable<Json>;
          docs?: NonNullable<Json>;
          email?: string | null;
          id?: string;
          name?: string;
          note?: string | null;
          org?: string | null;
          payout?: Json | null;
          phone?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          source?: string;
          staff_note?: string | null;
          state?: string | null;
          status?: string;
          type?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'partners_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      patron_levels: {
        Row: {
          level: number;
          min_points: number;
          need_clicks: number;
          need_first_sales: number;
          need_follows: number;
          need_verified: number;
          tier: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          level: number;
          min_points: number;
          need_clicks?: number;
          need_first_sales?: number;
          need_follows?: number;
          need_verified?: number;
          tier: string;
          title: string;
        };
        Update: {
          level?: number;
          min_points?: number;
          need_clicks?: number;
          need_first_sales?: number;
          need_follows?: number;
          need_verified?: number;
          tier?: string;
          title?: string;
        };
        Relationships: [];
      };
      patron_stats: {
        Row: {
          clicks: number;
          created_at: string;
          first_sales: number;
          follows: number;
          level: number;
          level_up_at: string | null;
          patron_id: string;
          points: number;
          updated_at: string;
          verified: number;
          patron_level_for: number | null;
        };
        ComputedFields: 'patron_level_for';
        Insert: {
          clicks?: number;
          created_at?: string;
          first_sales?: number;
          follows?: number;
          level?: number;
          level_up_at?: string | null;
          patron_id: string;
          points?: number;
          updated_at?: string;
          verified?: number;
        };
        Update: {
          clicks?: number;
          created_at?: string;
          first_sales?: number;
          follows?: number;
          level?: number;
          level_up_at?: string | null;
          patron_id?: string;
          points?: number;
          updated_at?: string;
          verified?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'patron_stats_level_fkey';
            columns: ['level'];
            isOneToOne: false;
            referencedRelation: 'patron_levels';
            referencedColumns: ['level'];
          },
          {
            foreignKeyName: 'patron_stats_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      point_events: {
        Row: {
          created_at: string;
          day: string;
          id: number;
          kind: string;
          patron_id: string;
          points: number;
          ref: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day?: string;
          id?: never;
          kind: string;
          patron_id: string;
          points: number;
          ref: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: never;
          kind?: string;
          patron_id?: string;
          points?: number;
          ref?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'point_events_kind_fkey';
            columns: ['kind'];
            isOneToOne: false;
            referencedRelation: 'point_rules';
            referencedColumns: ['kind'];
          },
          {
            foreignKeyName: 'point_events_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      point_rules: {
        Row: {
          about: string;
          daily_cap: number | null;
          kind: string;
          points: number;
        };
        ComputedFields: never;
        Insert: {
          about?: string;
          daily_cap?: number | null;
          kind: string;
          points: number;
        };
        Update: {
          about?: string;
          daily_cap?: number | null;
          kind?: string;
          points?: number;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_at: string | null;
          birth_year: number | null;
          city: string | null;
          created_at: string;
          email: string | null;
          id: string;
          lang: string;
          last_active_on: string | null;
          mobile: string | null;
          name: string;
          phone: string | null;
          push_followed: boolean;
          push_orders: boolean;
          push_updates: boolean;
          referred_by: string | null;
          role: string;
          state: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_at?: string | null;
          birth_year?: number | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id: string;
          lang?: string;
          last_active_on?: string | null;
          mobile?: string | null;
          name?: string;
          phone?: string | null;
          push_followed?: boolean;
          push_orders?: boolean;
          push_updates?: boolean;
          referred_by?: string | null;
          role?: string;
          state?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_at?: string | null;
          birth_year?: number | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          lang?: string;
          last_active_on?: string | null;
          mobile?: string | null;
          name?: string;
          phone?: string | null;
          push_followed?: boolean;
          push_orders?: boolean;
          push_updates?: boolean;
          referred_by?: string | null;
          role?: string;
          state?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      push_jobs: {
        Row: {
          artisan_id: string | null;
          body: string;
          created_at: string;
          created_by: string | null;
          cursor: string | null;
          data: NonNullable<Json>;
          failed: number;
          finished_at: string | null;
          id: number;
          kind: string;
          last_error: string | null;
          locked_until: string | null;
          meet_id: string | null;
          people: number;
          segment: string | null;
          send_id: string | null;
          sent: number;
          status: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          body: string;
          created_at?: string;
          created_by?: string | null;
          cursor?: string | null;
          data?: NonNullable<Json>;
          failed?: number;
          finished_at?: string | null;
          id?: never;
          kind: string;
          last_error?: string | null;
          locked_until?: string | null;
          meet_id?: string | null;
          people?: number;
          segment?: string | null;
          send_id?: string | null;
          sent?: number;
          status?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string | null;
          body?: string;
          created_at?: string;
          created_by?: string | null;
          cursor?: string | null;
          data?: NonNullable<Json>;
          failed?: number;
          finished_at?: string | null;
          id?: never;
          kind?: string;
          last_error?: string | null;
          locked_until?: string | null;
          meet_id?: string | null;
          people?: number;
          segment?: string | null;
          send_id?: string | null;
          sent?: number;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_jobs_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'push_jobs_meet_id_fkey';
            columns: ['meet_id'];
            isOneToOne: false;
            referencedRelation: 'city_meets';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'push_jobs_send_id_fkey';
            columns: ['send_id'];
            isOneToOne: false;
            referencedRelation: 'push_sends';
            referencedColumns: ['id'];
          },
        ];
      };
      push_log: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_log_2026_12: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_log_2027_01: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_log_2027_02: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_log_2027_03: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_log_default: {
        Row: {
          at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          user_id: string;
        };
        Update: {
          at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_sends: {
        Row: {
          at: string;
          by: string | null;
          created_at: string;
          delivered: number;
          id: string;
          people: number;
          segment: string | null;
          status: string;
          template_id: string | null;
          template_name: string | null;
          test: boolean;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          by?: string | null;
          created_at?: string;
          delivered?: number;
          id?: string;
          people?: number;
          segment?: string | null;
          status?: string;
          template_id?: string | null;
          template_name?: string | null;
          test?: boolean;
          updated_at?: string;
        };
        Update: {
          at?: string;
          by?: string | null;
          created_at?: string;
          delivered?: number;
          id?: string;
          people?: number;
          segment?: string | null;
          status?: string;
          template_id?: string | null;
          template_name?: string | null;
          test?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_sends_template_id_fkey';
            columns: ['template_id'];
            isOneToOne: false;
            referencedRelation: 'push_templates';
            referencedColumns: ['id'];
          },
        ];
      };
      push_templates: {
        Row: {
          active: boolean;
          body: string;
          builtin: boolean;
          created_at: string;
          id: string;
          image: string | null;
          name: string;
          screen: string;
          segment: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          body: string;
          builtin?: boolean;
          created_at?: string;
          id?: string;
          image?: string | null;
          name: string;
          screen?: string;
          segment?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          body?: string;
          builtin?: boolean;
          created_at?: string;
          id?: string;
          image?: string | null;
          name?: string;
          screen?: string;
          segment?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      push_tokens: {
        Row: {
          created_at: string;
          platform: string | null;
          token: string;
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          platform?: string | null;
          token: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          platform?: string | null;
          token?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'app_users';
            referencedColumns: ['id'];
          },
        ];
      };
      reminders: {
        Row: {
          created_at: string;
          details: string | null;
          done: boolean;
          done_at: string | null;
          due_date: string | null;
          due_users: number | null;
          id: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          details?: string | null;
          done?: boolean;
          done_at?: string | null;
          due_date?: string | null;
          due_users?: number | null;
          id?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          details?: string | null;
          done?: boolean;
          done_at?: string | null;
          due_date?: string | null;
          due_users?: number | null;
          id?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          handled_at: string | null;
          handled_by: string | null;
          id: string;
          kind: string;
          note: string;
          reason: string;
          reporter: string | null;
          status: string;
          target_id: string;
          target_user: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          kind: string;
          note?: string;
          reason: string;
          reporter?: string | null;
          status?: string;
          target_id: string;
          target_user?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          handled_at?: string | null;
          handled_by?: string | null;
          id?: string;
          kind?: string;
          note?: string;
          reason?: string;
          reporter?: string | null;
          status?: string;
          target_id?: string;
          target_user?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reports_reporter_fkey';
            columns: ['reporter'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reports_target_user_fkey';
            columns: ['target_user'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      requests: {
        Row: {
          artisan_name: string | null;
          budget: number | null;
          craft: string | null;
          created_at: string;
          id: string;
          note: string | null;
          patron_email: string | null;
          patron_name: string | null;
          patron_phone: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_name?: string | null;
          budget?: number | null;
          craft?: string | null;
          created_at?: string;
          id?: string;
          note?: string | null;
          patron_email?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          artisan_name?: string | null;
          budget?: number | null;
          craft?: string | null;
          created_at?: string;
          id?: string;
          note?: string | null;
          patron_email?: string | null;
          patron_name?: string | null;
          patron_phone?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          created_at: string;
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      share_links: {
        Row: {
          clicks: number;
          code: string;
          created_at: string;
          owner_fp: string | null;
          patron_id: string;
          target: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          clicks?: number;
          code: string;
          created_at?: string;
          owner_fp?: string | null;
          patron_id: string;
          target: string;
          updated_at?: string;
        };
        Update: {
          clicks?: number;
          code?: string;
          created_at?: string;
          owner_fp?: string | null;
          patron_id?: string;
          target?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'share_links_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      stall_codes: {
        Row: {
          artisan_id: string | null;
          batch: string;
          code: string;
          created_at: string;
          created_by: string | null;
          last_scan_at: string | null;
          linked_at: string | null;
          linked_by: string | null;
          number: number;
          scans: number;
          stall: string | null;
        };
        ComputedFields: never;
        Insert: {
          artisan_id?: string | null;
          batch?: string;
          code: string;
          created_at?: string;
          created_by?: string | null;
          last_scan_at?: string | null;
          linked_at?: string | null;
          linked_by?: string | null;
          number: number;
          scans?: number;
          stall?: string | null;
        };
        Update: {
          artisan_id?: string | null;
          batch?: string;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          last_scan_at?: string | null;
          linked_at?: string | null;
          linked_by?: string | null;
          number?: number;
          scans?: number;
          stall?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'stall_codes_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
        ];
      };
      submissions: {
        Row: {
          artisan_id: string;
          artisan_name: string;
          artisan_uid: string | null;
          clean: NonNullable<Json>;
          craft: string | null;
          created_at: string;
          id: string;
          kind: string;
          lang: string | null;
          note: string | null;
          original: NonNullable<Json>;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          tell: boolean;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          artisan_name: string;
          artisan_uid?: string | null;
          clean: NonNullable<Json>;
          craft?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          lang?: string | null;
          note?: string | null;
          original: NonNullable<Json>;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          tell?: boolean;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string;
          artisan_name?: string;
          artisan_uid?: string | null;
          clean?: NonNullable<Json>;
          craft?: string | null;
          created_at?: string;
          id?: string;
          kind?: string;
          lang?: string | null;
          note?: string | null;
          original?: NonNullable<Json>;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          tell?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'submissions_artisan_uid_fkey';
            columns: ['artisan_uid'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      support_messages: {
        Row: {
          artisan_id: string;
          body: string;
          created_at: string;
          hold_reason: string | null;
          id: string;
          patron_id: string;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          body: string;
          created_at?: string;
          hold_reason?: string | null;
          id?: string;
          patron_id: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string;
          body?: string;
          created_at?: string;
          hold_reason?: string | null;
          id?: string;
          patron_id?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'support_messages_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'support_messages_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      thank_notes: {
        Row: {
          artisan_id: string;
          created_at: string;
          id: string;
          note: string;
          patron_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          created_at?: string;
          id?: string;
          note?: string;
          patron_id: string;
          updated_at?: string;
        };
        Update: {
          artisan_id?: string;
          created_at?: string;
          id?: string;
          note?: string;
          patron_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'thank_notes_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'thank_notes_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      usage_slots: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id?: never;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: never;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      usage_slots_2026_12: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id: number;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: number;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      usage_slots_2027_01: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id: number;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: number;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      usage_slots_2027_02: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id: number;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: number;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      usage_slots_2027_03: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id: number;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: number;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      usage_slots_default: {
        Row: {
          at: string;
          id: number;
          kind: string;
          who: string;
        };
        ComputedFields: never;
        Insert: {
          at?: string;
          id: number;
          kind: string;
          who: string;
        };
        Update: {
          at?: string;
          id?: number;
          kind?: string;
          who?: string;
        };
        Relationships: [];
      };
      works: {
        Row: {
          artisan_id: string;
          created_at: string;
          dims_cm: number[];
          hidden_by_staff: boolean;
          id: string;
          photos: string[];
          price_inr: number;
          status: string;
          stock: number;
          story: string | null;
          submission_id: string | null;
          title: string;
          updated_at: string;
          weight_kg: number;
        };
        ComputedFields: never;
        Insert: {
          artisan_id: string;
          created_at?: string;
          dims_cm?: number[];
          hidden_by_staff?: boolean;
          id?: string;
          photos?: string[];
          price_inr: number;
          status?: string;
          stock?: number;
          story?: string | null;
          submission_id?: string | null;
          title: string;
          updated_at?: string;
          weight_kg?: number;
        };
        Update: {
          artisan_id?: string;
          created_at?: string;
          dims_cm?: number[];
          hidden_by_staff?: boolean;
          id?: string;
          photos?: string[];
          price_inr?: number;
          status?: string;
          stock?: number;
          story?: string | null;
          submission_id?: string | null;
          title?: string;
          updated_at?: string;
          weight_kg?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'works_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'works_submission_id_fkey';
            columns: ['submission_id'];
            isOneToOne: false;
            referencedRelation: 'submissions';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      share_links_flagged: {
        Row: {
          code: string;
          day: string;
          patron_id: string;
          target: string;
          visitors: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'link_clicks_code_fkey';
            columns: ['code'];
            isOneToOne: false;
            referencedRelation: 'share_links';
            referencedColumns: ['code'];
          },
          {
            foreignKeyName: 'share_links_patron_id_fkey';
            columns: ['patron_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      stall_codes_list: {
        Row: {
          artisan_craft: string | null;
          artisan_id: string | null;
          artisan_name: string | null;
          artisan_slug: string | null;
          batch: string;
          code: string;
          created_at: string;
          created_by: string | null;
          last_scan_at: string | null;
          linked_at: string | null;
          linked_by: string | null;
          number: number;
          scans: number;
          stall: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'stall_codes_artisan_id_fkey';
            columns: ['artisan_id'];
            isOneToOne: false;
            referencedRelation: 'artisans';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Functions: {
      app_config: { Args: Record<PropertyKey, never>; Returns: Json };
      award_points: { Args: { p_kind: string; p_patron: string; p_points?: number; p_ref: string }; Returns: number };
      check_cron_token: { Args: { p_token: string }; Returns: boolean };
      city_meet_reminders: { Args: Record<PropertyKey, never>; Returns: number };
      cron_call: { Args: { p_function: string }; Returns: number };
      drop_old_partitions: { Args: { p_keep: number; p_table: string }; Returns: undefined };
      ensure_month_partitions: { Args: { p_from?: string; p_table: string }; Returns: undefined };
      health_snapshot: { Args: Record<PropertyKey, never>; Returns: Json };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_ops: { Args: Record<PropertyKey, never>; Returns: boolean };
      make_monthly: { Args: { p_col: string; p_pk: string; p_table: string }; Returns: undefined };
      my_thanks: { Args: Record<PropertyKey, never>; Returns: Json };
      my_title: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_activity_calc: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_agents: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_cache_put: { Args: { p_key: string; p_value: Json }; Returns: undefined };
      ops_daily: {
        Args: { p_days: number };
        Returns: {
          active: number;
          day: string;
          new_users: number;
          orders: number;
          repeat: number;
          total_users: number;
        }[];
      };
      ops_day_calc: { Args: { p_day: string }; Returns: undefined };
      ops_guard: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_kpis: { Args: { p_month: string }; Returns: Json };
      ops_kpis_calc: { Args: { p_month: string }; Returns: Json };
      ops_kpis_nightly: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_months: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_months_calc: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_segment_ids: { Args: { p_segment: string }; Returns: string[] };
      ops_segment_match: {
        Args: { p_segment: string; u: Omit<Database['public']['Tables']['app_users']['Row'], Database['public']['Tables']['app_users']['ComputedFields']> };
        Returns: boolean;
      };
      ops_segment_sizes: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_segments_calc: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_stats_nightly: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_stats_tick: { Args: Record<PropertyKey, never>; Returns: undefined };
      ops_tiles: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_tiles_calc: { Args: Record<PropertyKey, never>; Returns: Json };
      ops_users: {
        Args: { p_band?: string; p_page?: number; p_q?: string; p_role?: string; p_size?: number; p_sort?: string; p_status?: string };
        Returns: Json;
      };
      partition_upkeep: { Args: Record<PropertyKey, never>; Returns: undefined };
      patron_level_for: {
        Args: { s: Omit<Database['public']['Tables']['patron_stats']['Row'], Database['public']['Tables']['patron_stats']['ComputedFields']> };
        Returns: number;
      };
      patron_relevel: { Args: { p_patron: string }; Returns: undefined };
      phone_key: { Args: { p: string }; Returns: string };
      prune_old: { Args: Record<PropertyKey, never>; Returns: undefined };
      push_batch: { Args: { p_job: number; p_limit?: number }; Returns: Json };
      push_job_claim: {
        Args: { p_seconds?: number };
        Returns: {
          artisan_id: string | null;
          body: string;
          created_at: string;
          created_by: string | null;
          cursor: string | null;
          data: NonNullable<Json>;
          failed: number;
          finished_at: string | null;
          id: number;
          kind: string;
          last_error: string | null;
          locked_until: string | null;
          meet_id: string | null;
          people: number;
          segment: string | null;
          send_id: string | null;
          sent: number;
          status: string;
          title: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'push_jobs';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      record_share: { Args: { p_target: string }; Returns: undefined };
      record_watch: { Args: { p_video: string }; Returns: undefined };
      reminders_due: {
        Args: Record<PropertyKey, never>;
        Returns: {
          created_at: string;
          details: string | null;
          done: boolean;
          done_at: string | null;
          due_date: string | null;
          due_users: number | null;
          id: string;
          title: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'reminders';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      share_link_click: { Args: { p_code: string; p_viewer?: string; p_visitor: string }; Returns: string };
      share_link_for: { Args: { p_fp: string; p_patron: string; p_target: string }; Returns: string };
      stall_code_link: {
        Args: { p_artisan: string; p_code: string; p_stall?: string };
        Returns: {
          artisan_id: string | null;
          batch: string;
          code: string;
          created_at: string;
          created_by: string | null;
          last_scan_at: string | null;
          linked_at: string | null;
          linked_by: string | null;
          number: number;
          scans: number;
          stall: string | null;
        };
        SetofOptions: {
          from: '*';
          to: 'stall_codes';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      stall_code_open: { Args: { p_code: string }; Returns: Json };
      stall_code_unlink: {
        Args: { p_code: string };
        Returns: {
          artisan_id: string | null;
          batch: string;
          code: string;
          created_at: string;
          created_by: string | null;
          last_scan_at: string | null;
          linked_at: string | null;
          linked_by: string | null;
          number: number;
          scans: number;
          stall: string | null;
        };
        SetofOptions: {
          from: '*';
          to: 'stall_codes';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      stall_codes_make: {
        Args: { p_batch?: string; p_count: number };
        Returns: {
          artisan_id: string | null;
          batch: string;
          code: string;
          created_at: string;
          created_by: string | null;
          last_scan_at: string | null;
          linked_at: string | null;
          linked_by: string | null;
          number: number;
          scans: number;
          stall: string | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'stall_codes';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      support_for: { Args: { p_artisan: string; p_before?: string }; Returns: Json };
      take_daily_slot: { Args: { p_kind: string; p_limit: number; p_project_max?: number; p_who: string }; Returns: boolean };
      touch_active: { Args: Record<PropertyKey, never>; Returns: undefined };
      uuid_v7: { Args: Record<PropertyKey, never>; Returns: string };
      works_take_stock: { Args: { p_work: string }; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
