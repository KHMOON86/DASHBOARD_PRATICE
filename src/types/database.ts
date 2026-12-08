export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      pages: {
        Row: {
          blocks: NonNullable<Json>
          cover: string | null
          cover_type: string | null
          created_at: string
          icon: string | null
          id: string
          parent_id: string | null
          sort_order: number
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          blocks?: NonNullable<Json>
          cover?: string | null
          cover_type?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blocks?: NonNullable<Json>
          cover?: string | null
          cover_type?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pages_parent_id_fkey'
            columns: ['parent_id']
            isOneToOne: false
            referencedRelation: 'pages'
            referencedColumns: ['id']
          },
        ]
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