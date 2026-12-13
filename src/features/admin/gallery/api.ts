import { requireSupabase } from "~/lib/supabase/client";
import type { GalleryPhoto, GalleryPhotoInsert } from "~/lib/supabase/database.types";
import { deletePhoto, uploadPhoto } from "~/lib/supabase/media";
import { friendlyError } from "../api";

export type PhotoDetails = Omit<GalleryPhotoInsert, "photo_path">;

export async function listGalleryPhotos(): Promise<GalleryPhoto[]> {
  const { data, error } = await requireSupabase()
    .from("gallery_photos")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw friendlyError("load the photos", error);
  return data ?? [];
}

export async function addGalleryPhoto(file: File, details: PhotoDetails): Promise<GalleryPhoto> {
  const path = await uploadPhoto(file, "gallery");
  const { data, error } = await requireSupabase()
    .from("gallery_photos")
    .insert({ ...details, photo_path: path })
    .select()
    .single();
  if (error) {
    await deletePhoto(path);
    throw friendlyError("save the photo", error);
  }
  return data;
}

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

export async function deleteGalleryPhoto(photo: GalleryPhoto): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("gallery_photos")
    .delete({ count: "exact" })
    .eq("id", photo.id);
  if (error) throw friendlyError("delete the photo", error);
  if (count === 0) throw new Error("Could not delete the photo. Please reload and try again.");
  await deletePhoto(photo.photo_path);
}
