/**
 * Database types for the Supabase project, in the same shape `supabase gen types typescript`
 * produces. Keep in sync with supabase/migrations.
 */
export type DriveActivity =
  "plantation" | "cleanup" | "health_camp" | "road_safety" | "animal_care" | "other";
export type DriveStatus = "draft" | "published" | "cancelled" | "completed";
export type StaffRole = "admin" | "coordinator";

export interface Database {
  public: {
    Tables: {
      drives: {
        Row: {
          id: string;
          title: string;
          activity: DriveActivity;
          starts_at: string;
          ends_at: string;
          place: string;
          address: string | null;
          maps_url: string | null;
          meeting_point: string | null;
          what_to_bring: string | null;
          description: string | null;
          capacity: number | null;
          status: DriveStatus;
          attended_count: number | null;
          saplings_planted: number | null;
          result_summary: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          title: string;
          activity: DriveActivity;
          starts_at: string;
          ends_at: string;
          place: string;
          address?: string | null;
          maps_url?: string | null;
          meeting_point?: string | null;
          what_to_bring?: string | null;
          description?: string | null;
          capacity?: number | null;
          status?: DriveStatus;
          attended_count?: number | null;
          saplings_planted?: number | null;
          result_summary?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["drives"]["Insert"]>;
        Relationships: [];
      };
      registrations: {
        Row: {
          id: string;
          drive_id: string;
          user_id: string | null;
          name: string;
          phone: string;
          area: string | null;
          party_size: number;
          attended: boolean | null;
          created_at: string;
        };
        Insert: never;
        Update: { attended?: boolean | null };
        Relationships: [
          {
            foreignKeyName: "registrations_drive_id_fkey";
            columns: ["drive_id"];
            isOneToOne: false;
            referencedRelation: "drives";
            referencedColumns: ["id"];
          },
        ];
      };
      staff: {
        Row: { user_id: string; role: StaffRole; created_at: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      register_for_drive: {
        Args: {
          p_drive_id: string;
          p_name: string;
          p_phone: string;
          p_area: string;
          p_party_size: number;
        };
        Returns: string;
      };
      drive_spots_taken: {
        Args: { p_drive_ids: string[] };
        Returns: { drive_id: string; taken: number }[];
      };
    };
    Enums: {
      drive_activity: DriveActivity;
      drive_status: DriveStatus;
      staff_role: StaffRole;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Drive = Database["public"]["Tables"]["drives"]["Row"];
export type DriveInsert = Database["public"]["Tables"]["drives"]["Insert"];
export type Registration = Database["public"]["Tables"]["registrations"]["Row"];
