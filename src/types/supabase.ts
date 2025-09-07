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
      categories: {
        Row: {
          id: string
          name: string
          description: string
          image: string
          subcategories: string[] | null
          brands: string[] | null
          price_ranges: Json | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          name: string
          description: string
          image: string
          subcategories?: string[] | null
          brands?: string[] | null
          price_ranges?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string
          image?: string
          subcategories?: string[] | null
          brands?: string[] | null
          price_ranges?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          id: number
          name: string
          brand: string
          price: number
          original_price: number | null
          discount: number | null
          rating: number
          reviews: number
          image: string
          features: string[] | null
          in_stock: boolean | null
          category_id: string
          subcategory: string | null
          colors: string[] | null
          sizes: string[] | null
          description: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: number
          name: string
          brand: string
          price: number
          original_price?: number | null
          discount?: number | null
          rating: number
          reviews: number
          image: string
          features?: string[] | null
          in_stock?: boolean | null
          category_id: string
          subcategory?: string | null
          colors?: string[] | null
          sizes?: string[] | null
          description: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: number
          name?: string
          brand?: string
          price?: number
          original_price?: number | null
          discount?: number | null
          rating?: number
          reviews?: number
          image?: string
          features?: string[] | null
          in_stock?: boolean | null
          category_id?: string
          subcategory?: string | null
          colors?: string[] | null
          sizes?: string[] | null
          description?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      code_submissions: {
        Row: {
          id: string
          title: string
          description: string
          code: string
          language: string
          author_id: string
          bounty: number
          votes: number
          status: string
          difficulty: string
          tags: string[]
          created_at: string
          updated_at: string
          views: number
        }
        Insert: {
          id?: string
          title: string
          description: string
          code: string
          language: string
          author_id: string
          bounty: number
          votes?: number
          status?: string
          difficulty: string
          tags?: string[]
          created_at?: string
          updated_at?: string
          views?: number
        }
        Update: {
          id?: string
          title?: string
          description?: string
          code?: string
          language?: string
          author_id?: string
          bounty?: number
          votes?: number
          status?: string
          difficulty?: string
          tags?: string[]
          created_at?: string
          updated_at?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "code_submissions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      solutions: {
        Row: {
          id: string
          submission_id: string
          author_id: string
          code: string
          description: string
          explanation: string
          votes: number
          status: string
          created_at: string
          submitted_at: string
          reviewed_at: string | null
          bounty_awarded: number | null
          is_editable: boolean
          creator_comment: string | null
        }
        Insert: {
          id?: string
          submission_id: string
          author_id: string
          code: string
          description: string
          explanation: string
          votes?: number
          status?: string
          created_at?: string
          submitted_at?: string
          reviewed_at?: string | null
          bounty_awarded?: number | null
          is_editable?: boolean
          creator_comment?: string | null
        }
        Update: {
          id?: string
          submission_id?: string
          author_id?: string
          code?: string
          description?: string
          explanation?: string
          votes?: number
          status?: string
          created_at?: string
          submitted_at?: string
          reviewed_at?: string | null
          bounty_awarded?: number | null
          is_editable?: boolean
          creator_comment?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solutions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solutions_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "code_submissions"
            referencedColumns: ["id"]
          }
        ]
      }
      comments: {
        Row: {
          id: string
          submission_id: string
          author_id: string
          content: string
          votes: number
          created_at: string
          parent_id: string | null
        }
        Insert: {
          id?: string
          submission_id: string
          author_id: string
          content: string
          votes?: number
          created_at?: string
          parent_id?: string | null
        }
        Update: {
          id?: string
          submission_id?: string
          author_id?: string
          content?: string
          votes?: number
          created_at?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "code_submissions"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          id: string
          username: string
          email: string
          avatar_url: string | null
          level: number
          xp: number
          balance: number
          total_earned: number
          rank: string
          joined_at: string
          updated_at: string | null
        }
        Insert: {
          id: string
          username: string
          email: string
          avatar_url?: string | null
          level?: number
          xp?: number
          balance?: number
          total_earned?: number
          rank?: string
          joined_at?: string
          updated_at?: string | null
        }
        Update: {
          id?: string
          username?: string
          email?: string
          avatar_url?: string | null
          level?: number
          xp?: number
          balance?: number
          total_earned?: number
          rank?: string
          joined_at?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_badges: {
        Row: {
          id: string
          user_id: string
          badge_id: string
          unlocked_at: string
        }
        Insert: {
          id?: string
          user_id: string
          badge_id: string
          unlocked_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          badge_id?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      badges: {
        Row: {
          id: string
          name: string
          description: string
          icon: string
          rarity: string
          category: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          icon: string
          rarity: string
          category: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          icon?: string
          rarity?: string
          category?: string
        }
        Relationships: []
      }
      user_stats: {
        Row: {
          user_id: string
          code_submissions: number
          bounties_hunted: number
          successful_fixes: number
          total_votes: number
          average_rating: number
          streak_days: number
          updated_at: string
        }
        Insert: {
          user_id: string
          code_submissions?: number
          bounties_hunted?: number
          successful_fixes?: number
          total_votes?: number
          average_rating?: number
          streak_days?: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          code_submissions?: number
          bounties_hunted?: number
          successful_fixes?: number
          total_votes?: number
          average_rating?: number
          streak_days?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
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