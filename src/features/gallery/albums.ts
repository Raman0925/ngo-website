import type { GalleryAlbum } from "~/lib/supabase/database.types";

export const GALLERY_ALBUMS = [
  "Education",
  "Health",
  "Community",
  "Events",
  "Environment",
] as const satisfies readonly GalleryAlbum[];
