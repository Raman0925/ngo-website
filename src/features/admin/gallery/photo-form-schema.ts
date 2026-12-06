import { z } from "zod";
import { GALLERY_ALBUMS } from "~/features/gallery/albums";
import type { GalleryPhoto } from "~/lib/supabase/database.types";

/**
 * Caption, album and "show on the website". Limits mirror the checks on public.gallery_photos.
 * The parsed result is exactly the columns to save (PhotoDetails in ./api).
 */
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
