import { z } from "zod";
import type { GalleryAlbum, GalleryPhoto } from "~/lib/supabase/database.types";
import type { PhotoDetails } from "./api";

/** The albums on /gallery, in the order of its filter buttons. */
export const GALLERY_ALBUMS = [
  "Education",
  "Health",
  "Community",
  "Events",
  "Environment",
] as const satisfies readonly GalleryAlbum[];

/** Caption, album and "show on the website". Limits mirror the checks on public.gallery_photos. */
export const photoFormSchema = z.object({
  caption: z.string().trim().min(3, "At least 3 characters").max(160, "Up to 160 characters"),
  album: z.enum(GALLERY_ALBUMS, { message: "Pick an album" }),
  published: z.boolean(),
});

/** What the form fields hold. */
export type PhotoFormInput = z.input<typeof photoFormSchema>;
/** What the form produces after validation (ready to save). */
export type PhotoFormData = z.output<typeof photoFormSchema>;

/** A blank form for a new upload: most photos are from plantation drives. */
export function emptyPhotoForm(): PhotoFormInput {
  return { caption: "", album: "Environment", published: true };
}

/** An uploaded photo → form fields. */
export function photoToForm(photo: GalleryPhoto): PhotoFormInput {
  return { caption: photo.caption, album: photo.album, published: photo.published };
}

/** Validated form data → the columns to save. */
export function formToDetails(data: PhotoFormData): PhotoDetails {
  return { caption: data.caption, album: data.album, published: data.published };
}
