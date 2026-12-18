export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

/**
 * Database types generated from Supabase schema.
 * Last updated: 2025-12-18
 */
export interface Database {
  public: {
    Tables: {
      exercises: {
        Row: {
          id: string
          user_id: string | null
          name: string
          normalized_name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          normalized_name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          normalized_name?: string
          created_at?: string
          updated_at?: string
        }
      }
      workouts: {
        Row: {
          id: string
          user_id: string | null
          name: string
          created_at: string
          updated_at: string

        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          created_at?: string
          updated_at?: string

        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          created_at?: string
          updated_at?: string

        }
      }
      workout_days: {
        Row: {
          id: string
          workout_id: string | null
          day_id: string
          name: string
          exercises: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workout_id?: string | null
          day_id: string
          name: string
          exercises?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          workout_id?: string | null
          day_id?: string
          name?: string
          exercises?: Json
          created_at?: string
          updated_at?: string
        }
      }
      workout_logs: {
        Row: {
          id: string
          user_id: string | null
          workout_id: string | null
          workout_day_id: string | null
          exercise_id: string
          exercise_name: string
          weight: number
          avg_reps: number
          sets: number
          volume: number
          performed_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          workout_id?: string | null
          workout_day_id?: string | null
          exercise_id: string
          exercise_name: string
          weight: number
          avg_reps: number
          sets?: number // Default: 1
          volume?: never // Generated column
          performed_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          workout_id?: string | null
          workout_day_id?: string | null
          exercise_id?: string
          exercise_name?: string
          weight?: number
          avg_reps?: number
          sets?: number
          volume?: never // Generated column
          performed_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      verification_codes: {
        Row: {
          id: string
          email: string
          code: string
          expires_at: string
          used_at: string | null
          created_at: string
          attempts: number
        }
        Insert: {
          id?: string
          email: string
          code: string
          expires_at: string
          used_at?: string | null
          created_at?: string
          attempts?: number
        }
        Update: {
          id?: string
          email?: string
          code?: string
          expires_at?: string
          used_at?: string | null
          created_at?: string
          attempts?: number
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
      [_ in never]: never
    }
  }
}
