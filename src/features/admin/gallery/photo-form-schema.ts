import { z } from "zod";
import { GALLERY_ALBUMS } from "~/features/gallery/albums";
import type { GalleryPhoto } from "~/lib/supabase/database.types";

export const photoFormSchema = z.object({
  caption: z.string().trim().min(3, "At least 3 characters").max(160, "Up to 160 characters"),
  album: z.enum(GALLERY_ALBUMS, { message: "Pick an album" }),
  published: z.boolean(),
});

export type PhotoFormInput = z.input<typeof photoFormSchema>;
export type PhotoFormData = z.output<typeof photoFormSchema>;

export function emptyPhotoForm(): PhotoFormInput {
  return { caption: "", album: "Environment", published: true };
}

export function photoToForm(photo: GalleryPhoto): PhotoFormInput {
  return { caption: photo.caption, album: photo.album, published: photo.published };
}
