/**
 * Database types for the Supabase project, in the same shape `supabase gen types typescript`
 * produces. Keep in sync with supabase/migrations.
 */
export type DriveActivity =
  "plantation" | "cleanup" | "health_camp" | "road_safety" | "animal_care" | "other";
export type DriveStatus = "draft" | "published" | "cancelled" | "completed";
export type StaffRole = "admin" | "coordinator";
export type JobType = "Full-time" | "Part-time" | "Volunteer" | "Fellowship" | "Internship";
export type TeamGroup = "Founders" | "Leadership" | "Board of Trustees" | "Advisors" | "Volunteers";
export type GalleryAlbum = "Education" | "Health" | "Community" | "Events" | "Environment";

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
      announcements: {
        Row: {
          id: string;
          title: string;
          message: string;
          link_url: string | null;
          link_label: string | null;
          published: boolean;
          ends_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          title: string;
          message: string;
          link_url?: string | null;
          link_label?: string | null;
          published?: boolean;
          ends_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["announcements"]["Insert"]>;
        Relationships: [];
      };
      jobs: {
        Row: {
          id: string;
          title: string;
          location: string;
          type: JobType;
          summary: string;
          responsibilities: string[];
          requirements: string[];
          apply_url: string | null;
          published: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          title: string;
          location: string;
          type: JobType;
          summary: string;
          responsibilities?: string[];
          requirements?: string[];
          apply_url?: string | null;
          published?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["jobs"]["Insert"]>;
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string;
          name: string;
          role: string;
          team_group: TeamGroup;
          bio: string | null;
          photo_path: string | null;
          linkedin: string | null;
          sort_order: number;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          role: string;
          team_group: TeamGroup;
          bio?: string | null;
          photo_path?: string | null;
          linkedin?: string | null;
          sort_order?: number;
          published?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["team_members"]["Insert"]>;
        Relationships: [];
      };
      gallery_photos: {
        Row: {
          id: string;
          photo_path: string;
          album: GalleryAlbum;
          caption: string;
          published: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: { photo_path: string; album: GalleryAlbum; caption: string; published?: boolean };
        Update: { album?: GalleryAlbum; caption?: string; published?: boolean };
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
      list_staff: {
        Args: Record<string, never>;
        Returns: { user_id: string; email: string; role: StaffRole; created_at: string }[];
      };
      add_staff: {
        Args: { p_email: string; p_role: StaffRole };
        Returns: string;
      };
      remove_staff: {
        Args: { p_user_id: string };
        Returns: undefined;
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
export type Announcement = Database["public"]["Tables"]["announcements"]["Row"];
export type AnnouncementInsert = Database["public"]["Tables"]["announcements"]["Insert"];
export type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
export type JobInsert = Database["public"]["Tables"]["jobs"]["Insert"];
export type TeamMemberRow = Database["public"]["Tables"]["team_members"]["Row"];
export type TeamMemberInsert = Database["public"]["Tables"]["team_members"]["Insert"];
export type GalleryPhoto = Database["public"]["Tables"]["gallery_photos"]["Row"];
export type GalleryPhotoInsert = Database["public"]["Tables"]["gallery_photos"]["Insert"];
export type StaffMember = Database["public"]["Functions"]["list_staff"]["Returns"][number];
