import { queryOptions, useQuery } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { getSupabase } from "~/lib/supabase/client";
import { mediaUrl } from "~/lib/supabase/media";
import type { GalleryAlbum } from "~/lib/supabase/database.types";
import type { GalleryItem } from "~/types";

/** A photo staff uploaded from /admin. Shown from its public URL rather than the image registry. */
export interface UploadedGalleryItem {
  id: string;
  /** Full public URL of the photo. */
  src: string;
  album: GalleryAlbum;
  /** Also the photo's alt text. */
  caption: string;
}

/** One photo on /gallery: built into the site (`image` registry key) or uploaded (`src` URL). */
export type GalleryEntry = GalleryItem | UploadedGalleryItem;

export function isUploaded(entry: GalleryEntry): entry is UploadedGalleryItem {
  return "src" in entry;
}

/** A stable, unique key for an entry: for React lists and for remembering the open photo. */
export function entryKey(entry: GalleryEntry): string {
  return isUploaded(entry) ? `upload-${entry.id}` : `${entry.image}-${entry.caption}`;
}

/**
 * Published uploaded photos, newest first. Empty when Supabase isn't set up.
 * Throws the raw error when the request fails (the page just keeps its built-in photos).
 */
export async function listUploadedPhotos(): Promise<UploadedGalleryItem[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  // Filter on `published` too: signed-in staff are allowed to read hidden photos.
  const { data, error } = await supabase
    .from("gallery_photos")
    .select("id, photo_path, album, caption")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? [])
    .map((row) => ({
      id: row.id,
      src: mediaUrl(row.photo_path),
      album: row.album,
      caption: row.caption,
    }))
    .filter((item) => item.src !== "");
}

/** Published uploaded photos for /gallery. */
export const uploadedPhotosQuery = queryOptions({
  queryKey: queryKeys.gallery.published(),
  queryFn: () => listUploadedPhotos(),
});

/** Stable empty list, so the page doesn't re-render on a "new" []. */
const NO_PHOTOS: UploadedGalleryItem[] = [];

/**
 * Uploaded photos for /gallery, loaded in the browser after the prerendered page shows.
 * Starts (and stays, if anything goes wrong) as an empty list.
 */
export function useUploadedPhotos(): UploadedGalleryItem[] {
  const { data = NO_PHOTOS } = useQuery(uploadedPhotosQuery);
  return data;
}
