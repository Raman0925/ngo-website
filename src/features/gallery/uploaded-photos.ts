import { queryOptions, useQuery } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { getSupabase } from "~/lib/supabase/client";
import { mediaUrl } from "~/lib/supabase/media";
import type { GalleryAlbum } from "~/lib/supabase/database.types";
import type { GalleryItem } from "~/types";

export interface UploadedGalleryItem {
  id: string;
  src: string;
  album: GalleryAlbum;
  caption: string;
}

export type GalleryEntry = GalleryItem | UploadedGalleryItem;

export function isUploaded(entry: GalleryEntry): entry is UploadedGalleryItem {
  return "src" in entry;
}

export function entryKey(entry: GalleryEntry): string {
  return isUploaded(entry) ? `upload-${entry.id}` : `${entry.image}-${entry.caption}`;
}

export async function listUploadedPhotos(): Promise<UploadedGalleryItem[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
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

export const uploadedPhotosQuery = queryOptions({
  queryKey: queryKeys.gallery.published(),
  queryFn: () => listUploadedPhotos(),
});

const NO_PHOTOS: UploadedGalleryItem[] = [];

export function useUploadedPhotos(): UploadedGalleryItem[] {
  const { data = NO_PHOTOS } = useQuery(uploadedPhotosQuery);
  return data;
}
