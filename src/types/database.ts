/**
 * @file database.ts - Supabase database type definitions
 * @description Complete TypeScript types for all StudySnap database tables
 * @module types/database
 */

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
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          sender_id: string
          content_type: 'photo' | 'video' | 'text'
          message_mode: 'study' | 'social'
          media_url: string | null
          text_content: string | null
          thumbnail_url: string | null
          group_id: string | null
          ocr_text: string | null
          content_tags: string[] | null
          recipient_id: string | null
          expires_at: string | null
          viewed: boolean
          viewed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          content_type: 'photo' | 'video' | 'text'
          message_mode: 'study' | 'social'
          media_url?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
          group_id?: string | null
          ocr_text?: string | null
          content_tags?: string[] | null
          recipient_id?: string | null
          expires_at?: string | null
          viewed?: boolean
          viewed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          content_type?: 'photo' | 'video' | 'text'
          message_mode?: 'study' | 'social'
          media_url?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
          group_id?: string | null
          ocr_text?: string | null
          content_tags?: string[] | null
          recipient_id?: string | null
          expires_at?: string | null
          viewed?: boolean
          viewed_at?: string | null
          created_at?: string
        }
      }
      class_groups: {
        Row: {
          id: string
          name: string
          course_code: string
          university: string
          semester: string
          invite_code: string
          creator_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          course_code: string
          university: string
          semester: string
          invite_code?: string
          creator_id: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          course_code?: string
          university?: string
          semester?: string
          invite_code?: string
          creator_id?: string
          created_at?: string
        }
      }
      group_members: {
        Row: {
          id: string
          group_id: string
          user_id: string
          role: 'admin' | 'moderator' | 'member'
          joined_at: string
        }
        Insert: {
          id?: string
          group_id: string
          user_id: string
          role?: 'admin' | 'moderator' | 'member'
          joined_at?: string
        }
        Update: {
          id?: string
          group_id?: string
          user_id?: string
          role?: 'admin' | 'moderator' | 'member'
          joined_at?: string
        }
      }
      friends: {
        Row: {
          id: string
          user_id: string
          friend_id: string
          status: 'pending' | 'accepted' | 'blocked'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          friend_id: string
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          friend_id?: string
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
        }
      }
      study_sessions: {
        Row: {
          id: string
          class_group_id: string
          creator_id: string
          title: string
          description: string | null
          location: string
          start_time: string
          end_time: string
          max_attendees: number | null
          created_at: string
          canceled: boolean
        }
        Insert: {
          id?: string
          class_group_id: string
          creator_id: string
          title: string
          description?: string | null
          location: string
          start_time: string
          end_time: string
          max_attendees?: number | null
          created_at?: string
          canceled?: boolean
        }
        Update: {
          id?: string
          class_group_id?: string
          creator_id?: string
          title?: string
          description?: string | null
          location?: string
          start_time?: string
          end_time?: string
          max_attendees?: number | null
          created_at?: string
          canceled?: boolean
        }
      }
      session_attendees: {
        Row: {
          id: string
          session_id: string
          user_id: string
          joined_at: string
        }
        Insert: {
          id?: string
          session_id: string
          user_id: string
          joined_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          joined_at?: string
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
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for common use cases
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type ClassGroup = Database['public']['Tables']['class_groups']['Row']
export type GroupMember = Database['public']['Tables']['group_members']['Row']
export type Friend = Database['public']['Tables']['friends']['Row']
export type StudySession = Database['public']['Tables']['study_sessions']['Row']
export type SessionAttendee = Database['public']['Tables']['session_attendees']['Row']

// Type guards for message modes
export const isStudyMessage = (message: Message): boolean => {
  return message.message_mode === 'study' && message.group_id !== null
}

export const isSocialMessage = (message: Message): boolean => {
  return message.message_mode === 'social' && message.recipient_id !== null
} 