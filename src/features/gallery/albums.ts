import type { GalleryAlbum } from "~/lib/supabase/database.types";

/** The albums on /gallery, in the order of its filter buttons. */
export const GALLERY_ALBUMS = [
  "Education",
  "Health",
  "Community",
  "Events",
  "Environment",
] as const satisfies readonly GalleryAlbum[];
