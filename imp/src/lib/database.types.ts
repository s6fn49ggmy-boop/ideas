// Generated from the database. Don't edit by hand. Regenerate after each migration:
//   npx supabase gen types typescript --local > src/lib/database.types.ts


export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "afters": {
                  Row: {
                    "area": string | null,"capacity": number | null,"chat_id": string | null,"city": string | null,"created_at": string | null,"host": string | null,"id": string,"is_online": boolean | null,"lat": number | null,"lng": number | null,"starts_at": string,"title": string,"venue": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "area"?: string | null,"capacity"?: number | null,"chat_id"?: string | null,"city"?: string | null,"created_at"?: string | null,"host"?: string | null,"id"?: string,"is_online"?: boolean | null,"lat"?: number | null,"lng"?: number | null,"starts_at": string,"title": string,"venue"?: string | null
                  }
                  Update: {
                    "area"?: string | null,"capacity"?: number | null,"chat_id"?: string | null,"city"?: string | null,"created_at"?: string | null,"host"?: string | null,"id"?: string,"is_online"?: boolean | null,"lat"?: number | null,"lng"?: number | null,"starts_at"?: string,"title"?: string,"venue"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "afters_chat_id_fkey"
      columns: ["chat_id"]
isOneToOne: false
      referencedRelation: "chats"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "afters_host_fkey"
      columns: ["host"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"blocks": {
                  Row: {
                    "blocked": string,"blocker": string,"created_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "blocked": string,"blocker": string,"created_at"?: string | null
                  }
                  Update: {
                    "blocked"?: string,"blocker"?: string,"created_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "blocks_blocked_fkey"
      columns: ["blocked"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blocks_blocker_fkey"
      columns: ["blocker"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"chat_members": {
                  Row: {
                    "chat_id": string,"last_read_at": string | null,"muted": boolean | null,"role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chat_id": string,"last_read_at"?: string | null,"muted"?: boolean | null,"role"?: string,"user_id": string
                  }
                  Update: {
                    "chat_id"?: string,"last_read_at"?: string | null,"muted"?: boolean | null,"role"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chat_members_chat_id_fkey"
      columns: ["chat_id"]
isOneToOne: false
      referencedRelation: "chats"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "chat_members_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"chats": {
                  Row: {
                    "created_at": string | null,"created_by": string | null,"id": string,"is_adult_only": boolean,"kind": Database["public"]['Enums']["chat_kind"],"name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string | null,"created_by"?: string | null,"id"?: string,"is_adult_only"?: boolean,"kind": Database["public"]['Enums']["chat_kind"],"name"?: string | null
                  }
                  Update: {
                    "created_at"?: string | null,"created_by"?: string | null,"id"?: string,"is_adult_only"?: boolean,"kind"?: Database["public"]['Enums']["chat_kind"],"name"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "chats_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"comments": {
                  Row: {
                    "author": string | null,"body": string,"created_at": string | null,"id": string,"post_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string | null,"body": string,"created_at"?: string | null,"id"?: string,"post_id"?: string | null
                  }
                  Update: {
                    "author"?: string | null,"body"?: string,"created_at"?: string | null,"id"?: string,"post_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "comments_author_fkey"
      columns: ["author"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comments_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    }
                  ]
                },"connects": {
                  Row: {
                    "addressee": string | null,"created_at": string | null,"id": string,"note": string | null,"requester": string | null,"status": Database["public"]['Enums']["connect_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "addressee"?: string | null,"created_at"?: string | null,"id"?: string,"note"?: string | null,"requester"?: string | null,"status"?: Database["public"]['Enums']["connect_status"]
                  }
                  Update: {
                    "addressee"?: string | null,"created_at"?: string | null,"id"?: string,"note"?: string | null,"requester"?: string | null,"status"?: Database["public"]['Enums']["connect_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "connects_addressee_fkey"
      columns: ["addressee"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "connects_requester_fkey"
      columns: ["requester"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"follows": {
                  Row: {
                    "created_at": string | null,"followee": string,"follower": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string | null,"followee": string,"follower": string
                  }
                  Update: {
                    "created_at"?: string | null,"followee"?: string,"follower"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "follows_followee_fkey"
      columns: ["followee"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "follows_follower_fkey"
      columns: ["follower"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string | null,"chat_id": string | null,"created_at": string | null,"id": string,"sender": string | null,"topic_id": string | null,"vanish": boolean | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"chat_id"?: string | null,"created_at"?: string | null,"id"?: string,"sender"?: string | null,"topic_id"?: string | null,"vanish"?: boolean | null
                  }
                  Update: {
                    "body"?: string | null,"chat_id"?: string | null,"created_at"?: string | null,"id"?: string,"sender"?: string | null,"topic_id"?: string | null,"vanish"?: boolean | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_chat_id_fkey"
      columns: ["chat_id"]
isOneToOne: false
      referencedRelation: "chats"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_sender_fkey"
      columns: ["sender"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_topic_id_fkey"
      columns: ["topic_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author": string,"caption": string | null,"created_at": string | null,"dual_url": string | null,"duration_s": number | null,"filter": string | null,"id": string,"kind": Database["public"]['Enums']["post_kind"],"media_type": string | null,"media_url": string | null,"overlay_style": string | null,"overlay_text": string | null,"result_amount": string | null,"result_proof_approved": boolean | null,"sound_id": string | null,"tags": (string)[] | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author": string,"caption"?: string | null,"created_at"?: string | null,"dual_url"?: string | null,"duration_s"?: number | null,"filter"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["post_kind"],"media_type"?: string | null,"media_url"?: string | null,"overlay_style"?: string | null,"overlay_text"?: string | null,"result_amount"?: string | null,"result_proof_approved"?: boolean | null,"sound_id"?: string | null,"tags"?: (string)[] | null
                  }
                  Update: {
                    "author"?: string,"caption"?: string | null,"created_at"?: string | null,"dual_url"?: string | null,"duration_s"?: number | null,"filter"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["post_kind"],"media_type"?: string | null,"media_url"?: string | null,"overlay_style"?: string | null,"overlay_text"?: string | null,"result_amount"?: string | null,"result_proof_approved"?: boolean | null,"sound_id"?: string | null,"tags"?: (string)[] | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_author_fkey"
      columns: ["author"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"can_help_with": string | null,"city": string | null,"country": string | null,"cover_url": string | null,"created_at": string,"display_name": string,"handle": string,"id": string,"imp_plus": boolean,"interests": (string)[],"is_minor": boolean,"lat": number | null,"linked_accounts": boolean,"lng": number | null,"looking_for": string | null,"proven_results": boolean,"show_on_globe": boolean,"type": Database["public"]['Enums']["person_type"],"uni": string | null,"updated_at": string,"verified_person": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"can_help_with"?: string | null,"city"?: string | null,"country"?: string | null,"cover_url"?: string | null,"created_at"?: string,"display_name": string,"handle": string,"id": string,"imp_plus"?: boolean,"interests"?: (string)[],"is_minor"?: boolean,"lat"?: number | null,"linked_accounts"?: boolean,"lng"?: number | null,"looking_for"?: string | null,"proven_results"?: boolean,"show_on_globe"?: boolean,"type"?: Database["public"]['Enums']["person_type"],"uni"?: string | null,"updated_at"?: string,"verified_person"?: boolean
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"can_help_with"?: string | null,"city"?: string | null,"country"?: string | null,"cover_url"?: string | null,"created_at"?: string,"display_name"?: string,"handle"?: string,"id"?: string,"imp_plus"?: boolean,"interests"?: (string)[],"is_minor"?: boolean,"lat"?: number | null,"linked_accounts"?: boolean,"lng"?: number | null,"looking_for"?: string | null,"proven_results"?: boolean,"show_on_globe"?: boolean,"type"?: Database["public"]['Enums']["person_type"],"uni"?: string | null,"updated_at"?: string,"verified_person"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"reactions": {
                  Row: {
                    "created_at": string | null,"emoji": string,"post_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string | null,"emoji": string,"post_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string | null,"emoji"?: string,"post_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reactions_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reactions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "created_at": string | null,"id": string,"reason": string,"reporter": string | null,"status": string,"target_id": string,"target_type": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string | null,"id"?: string,"reason": string,"reporter"?: string | null,"status"?: string,"target_id": string,"target_type"?: string | null
                  }
                  Update: {
                    "created_at"?: string | null,"id"?: string,"reason"?: string,"reporter"?: string | null,"status"?: string,"target_id"?: string,"target_type"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_reporter_fkey"
      columns: ["reporter"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"rsvps": {
                  Row: {
                    "afters_id": string,"created_at": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "afters_id": string,"created_at"?: string | null,"user_id": string
                  }
                  Update: {
                    "afters_id"?: string,"created_at"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rsvps_afters_id_fkey"
      columns: ["afters_id"]
isOneToOne: false
      referencedRelation: "afters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "rsvps_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"saves": {
                  Row: {
                    "post_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "post_id": string,"user_id": string
                  }
                  Update: {
                    "post_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "saves_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "saves_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"stories": {
                  Row: {
                    "author": string | null,"expires_at": string,"id": string,"media_url": string,"overlay_text": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string | null,"expires_at"?: string,"id"?: string,"media_url": string,"overlay_text"?: string | null
                  }
                  Update: {
                    "author"?: string | null,"expires_at"?: string,"id"?: string,"media_url"?: string,"overlay_text"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "stories_author_fkey"
      columns: ["author"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"testimonials": {
                  Row: {
                    "approved": boolean | null,"author": string | null,"body": string,"created_at": string | null,"id": string,"subject": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "approved"?: boolean | null,"author"?: string | null,"body": string,"created_at"?: string | null,"id"?: string,"subject"?: string | null
                  }
                  Update: {
                    "approved"?: boolean | null,"author"?: string | null,"body"?: string,"created_at"?: string | null,"id"?: string,"subject"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "testimonials_author_fkey"
      columns: ["author"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "testimonials_subject_fkey"
      columns: ["subject"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"topics": {
                  Row: {
                    "chat_id": string | null,"id": string,"is_afters": boolean | null,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chat_id"?: string | null,"id"?: string,"is_afters"?: boolean | null,"name": string
                  }
                  Update: {
                    "chat_id"?: string | null,"id"?: string,"is_afters"?: boolean | null,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topics_chat_id_fkey"
      columns: ["chat_id"]
isOneToOne: false
      referencedRelation: "chats"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "can_dm":
{ Args: { "a": string,"b": string }; Returns: boolean
                           },
"profile_stats":
{ Args: { "p": string }; Returns: {
              "connects": number,"followers": number,"following": number,"posts": number
            }[]
                           }
          }
          Enums: {
            "chat_kind": "dm"|"group"|"channel","connect_status": "pending"|"accepted"|"declined","person_type": "business"|"creative"|"athlete"|"influencer"|"brand","post_kind": "post"|"result"|"opportunity"|"looking_for"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "chat_kind": ["dm", "group", "channel"],"connect_status": ["pending", "accepted", "declined"],"person_type": ["business", "creative", "athlete", "influencer", "brand"],"post_kind": ["post", "result", "opportunity", "looking_for"]
          }
        }
} as const
