/**
 * @file database.ts - Supabase database type definitions
 * @description Complete TypeScript types for all Studybara database tables
 * @module types/database
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      documents: {
        Row: {
          created_at: string | null
          description: string
          file_size: number | null
          file_url: string
          filename: string
          group_id: string | null
          id: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string | null
          description: string
          file_size?: number | null
          file_url: string
          filename: string
          group_id?: string | null
          id?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          file_size?: number | null
          file_url?: string
          filename?: string
          group_id?: string | null
          id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string | null
          id: string
          is_admin: boolean | null
          joined_at: string | null
          last_read: string | null
          user_id: string | null
        }
        Insert: {
          group_id?: string | null
          id?: string
          is_admin?: boolean | null
          joined_at?: string | null
          last_read?: string | null
          user_id?: string | null
        }
        Update: {
          group_id?: string | null
          id?: string
          is_admin?: boolean | null
          joined_at?: string | null
          last_read?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_direct_message: boolean | null
          name: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_direct_message?: boolean | null
          name?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_direct_message?: boolean | null
          name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          content_type: string | null
          created_at: string | null
          document_id: string | null
          group_id: string | null
          id: string
          media_url: string | null
          sender_id: string | null
          text_content: string | null
          thumbnail_url: string | null
        }
        Insert: {
          content_type?: string | null
          created_at?: string | null
          document_id?: string | null
          group_id?: string | null
          id?: string
          media_url?: string | null
          sender_id?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
        }
        Update: {
          content_type?: string | null
          created_at?: string | null
          document_id?: string | null
          group_id?: string | null
          id?: string
          media_url?: string | null
          sender_id?: string | null
          text_content?: string | null
          thumbnail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          display_name: string
          email: string
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_name: string
          email: string
          id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string
          email?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_join_direct_message_members: {
        Args: {
          p_group_id: string
          p_creator_id: string
          p_other_user_id: string
        }
        Returns: undefined
      }
      get_group_document_count: {
        Args: { p_group_id: string }
        Returns: number
      }
      get_group_storage_used: {
        Args: { p_group_id: string }
        Returns: number
      }
      get_recent_messages: {
        Args: { p_group_id: string; p_limit?: number; p_offset?: number }
        Returns: {
          id: string
          sender_id: string
          sender_name: string
          content_type: string
          text_content: string
          media_url: string
          thumbnail_url: string
          document_id: string
          document_name: string
          created_at: string
        }[]
      }
      has_unread_messages: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: boolean
      }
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
export type Group = Database['public']['Tables']['groups']['Row']
export type GroupMember = Database['public']['Tables']['group_members']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type Document = Database['public']['Tables']['documents']['Row']

// Type for message content types
export type MessageContentType = 'text' | 'photo' | 'video' | 'document'

// Type guards
export const isTextMessage = (message: Message): boolean => {
  return message.content_type === 'text'
}

export const isPhotoMessage = (message: Message): boolean => {
  return message.content_type === 'photo'
}

export const isVideoMessage = (message: Message): boolean => {
  return message.content_type === 'video'
}

export const isDocumentMessage = (message: Message): boolean => {
  return message.content_type === 'document'
}

export const isDirectMessage = (group: Group): boolean => {
  return group.is_direct_message === true
} 