import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId, withSaved } from "~/lib/query/list-updaters";
import type { GalleryPhoto } from "~/lib/supabase/database.types";
import {
  addGalleryPhoto,
  deleteGalleryPhoto,
  listGalleryPhotos,
  updateGalleryPhoto,
  type PhotoDetails,
} from "./api";

export const adminGalleryQuery = queryOptions({
  queryKey: queryKeys.gallery.admin(),
  queryFn: () => listGalleryPhotos(),
});

/** Keeps the staff list in step and marks /gallery out of date. */
function useGalleryCache() {
  const queryClient = useQueryClient();
  return (update: (rows: GalleryPhoto[] | undefined) => GalleryPhoto[] | undefined) => {
    queryClient.setQueryData(adminGalleryQuery.queryKey, update);
    void queryClient.invalidateQueries({ queryKey: queryKeys.gallery.published() });
  };
}

export function useAddGalleryPhoto() {
  const updateCache = useGalleryCache();
  return useMutation({
    mutationFn: ({ file, details }: { file: File; details: PhotoDetails }) =>
      addGalleryPhoto(file, details),
    onSuccess: (saved) => updateCache(withSaved(saved)),
  });
}

export function useUpdateGalleryPhoto() {
  const updateCache = useGalleryCache();
  return useMutation({
    mutationFn: ({ id, details }: { id: string; details: PhotoDetails }) =>
      updateGalleryPhoto(id, details),
    onSuccess: (saved) => updateCache(withSaved(saved)),
  });
}

export function useDeleteGalleryPhoto() {
  const updateCache = useGalleryCache();
  return useMutation({
    mutationFn: (photo: GalleryPhoto) => deleteGalleryPhoto(photo),
    onSuccess: (_, photo) => updateCache(withoutId(photo.id)),
  });
}
