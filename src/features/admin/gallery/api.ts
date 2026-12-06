import { requireSupabase } from "~/lib/supabase/client";
import type { GalleryPhoto, GalleryPhotoInsert } from "~/lib/supabase/database.types";
import { deletePhoto, uploadPhoto } from "~/lib/supabase/media";
import { friendlyError } from "../api";

/**
 * Data access for the Gallery tab. Each function throws an Error with a plain-words message.
 * Row-level security decides who may do what (staff: everything; visitors: published only).
 */

/** Caption, album and published: everything about a photo except the file itself. */
export type PhotoDetails = Omit<GalleryPhotoInsert, "photo_path">;

/** Every uploaded photo, hidden ones too, newest first. */
export async function listGalleryPhotos(): Promise<GalleryPhoto[]> {
  const { data, error } = await requireSupabase()
    .from("gallery_photos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw friendlyError("load the photos", error);
  return data ?? [];
}

/** Upload the file, then save its row. Returns the saved row. */
export async function addGalleryPhoto(file: File, details: PhotoDetails): Promise<GalleryPhoto> {
  const path = await uploadPhoto(file, "gallery");
  const { data, error } = await requireSupabase()
    .from("gallery_photos")
    .insert({ ...details, photo_path: path })
    .select()
    .single();
  if (error) {
    // Without its row nobody can see or delete the file, so don't leave it behind.
    await deletePhoto(path);
    throw friendlyError("save the photo", error);
  }
  return data;
}

/** Change a photo's caption, album or visibility. The file itself can't be changed. */
export async function updateGalleryPhoto(id: string, details: PhotoDetails): Promise<GalleryPhoto> {
  const { data, error } = await requireSupabase()
    .from("gallery_photos")
    .update(details)
    .eq("id", id)
    .select()
    .single();
  if (error) throw friendlyError("save the photo", error);
  return data;
}

/** Delete the row first (so the website stops showing it), then the stored file. */
export async function deleteGalleryPhoto(photo: GalleryPhoto): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("gallery_photos")
    .delete({ count: "exact" })
    .eq("id", photo.id);
  if (error) throw friendlyError("delete the photo", error);
  // Row-level security silently skips rows you may not delete.
  if (count === 0) throw new Error("Could not delete the photo. Please reload and try again.");
  await deletePhoto(photo.photo_path);
}
