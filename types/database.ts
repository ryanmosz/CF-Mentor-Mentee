export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'mentor' | 'mentee'
          profile_image?: string
          bio?: string
          company?: string
          title?: string
          industry?: string
          stage?: string
          location?: string
          timezone?: string
          linkedin_url?: string
          website_url?: string
          tags: string[]
          expertise_areas: string[]
          looking_for: string[]
          is_active: boolean
          profile_complete: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role: 'admin' | 'mentor' | 'mentee'
          profile_image?: string
          bio?: string
          company?: string
          title?: string
          industry?: string
          stage?: string
          location?: string
          timezone?: string
          linkedin_url?: string
          website_url?: string
          tags?: string[]
          expertise_areas?: string[]
          looking_for?: string[]
          is_active?: boolean
          profile_complete?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: 'admin' | 'mentor' | 'mentee'
          profile_image?: string
          bio?: string
          company?: string
          title?: string
          industry?: string
          stage?: string
          location?: string
          timezone?: string
          linkedin_url?: string
          website_url?: string
          tags?: string[]
          expertise_areas?: string[]
          looking_for?: string[]
          is_active?: boolean
          profile_complete?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      availability_slots: {
        Row: {
          id: string
          user_id: string
          day_of_week: number
          start_time: string
          end_time: string
          timezone: string
          is_recurring: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          day_of_week: number
          start_time: string
          end_time: string
          timezone: string
          is_recurring?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          timezone?: string
          is_recurring?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          mentor_id: string
          mentee_id: string
          start_time: string
          end_time: string
          status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          agenda?: string
          notes?: string
          rating?: number
          feedback?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          mentor_id: string
          mentee_id: string
          start_time: string
          end_time: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          agenda?: string
          notes?: string
          rating?: number
          feedback?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          mentor_id?: string
          mentee_id?: string
          start_time?: string
          end_time?: string
          status?: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
          agenda?: string
          notes?: string
          rating?: number
          feedback?: string
          created_at?: string
          updated_at?: string
        }
      }
      matches: {
        Row: {
          id: string
          mentee_id: string
          mentor_id: string
          score: number
          factors: Json
          status: 'pending' | 'accepted' | 'declined' | 'expired' | 'connected'
          expires_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          mentee_id: string
          mentor_id: string
          score: number
          factors: Json
          status?: 'pending' | 'accepted' | 'declined' | 'expired' | 'connected'
          expires_at: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          mentee_id?: string
          mentor_id?: string
          score?: number
          factors?: Json
          status?: 'pending' | 'accepted' | 'declined' | 'expired' | 'connected'
          expires_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      reputation_scores: {
        Row: {
          id: string
          user_id: string
          overall_score: number
          attendance_score: number
          response_time_score: number
          engagement_score: number
          total_meetings: number
          completed_meetings: number
          cancelled_meetings: number
          no_show_meetings: number
          avg_response_time_hours: number
          last_calculated_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          overall_score?: number
          attendance_score?: number
          response_time_score?: number
          engagement_score?: number
          total_meetings?: number
          completed_meetings?: number
          cancelled_meetings?: number
          no_show_meetings?: number
          avg_response_time_hours?: number
          last_calculated_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          overall_score?: number
          attendance_score?: number
          response_time_score?: number
          engagement_score?: number
          total_meetings?: number
          completed_meetings?: number
          cancelled_meetings?: number
          no_show_meetings?: number
          avg_response_time_hours?: number
          last_calculated_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id?: string
          action: string
          resource_type: string
          resource_id?: string
          details: Json
          ip_address?: string
          user_agent?: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          action: string
          resource_type: string
          resource_id?: string
          details: Json
          ip_address?: string
          user_agent?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          action?: string
          resource_type?: string
          resource_id?: string
          details?: Json
          ip_address?: string
          user_agent?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'mentor' | 'mentee'
      booking_status: 'scheduled' | 'completed' | 'cancelled' | 'no_show'
      match_status: 'pending' | 'accepted' | 'declined' | 'expired' | 'connected'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
