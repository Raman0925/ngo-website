import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import type { GalleryPhoto } from "~/lib/supabase/database.types";
import { mediaUrl } from "~/lib/supabase/media";
import { ConfirmDialog } from "../confirm-dialog";
import { QueryView } from "../query-view";
import { usePendingFocus } from "../use-pending-focus";
import type { PhotoDetails } from "./api";
import { PhotoForm } from "./photo-form";
import { emptyPhotoForm, photoToForm } from "./photo-form-schema";
import { PhotoGrid } from "./photo-grid";
import {
  adminGalleryQuery,
  useAddGalleryPhoto,
  useDeleteGalleryPhoto,
  useUpdateGalleryPhoto,
} from "./queries";

/** The list (with the upload form on top), or the form for editing one photo. */
type View = { kind: "list" } | { kind: "edit"; photo: GalleryPhoto };

/** The Gallery tab: upload photos for /gallery, then edit, hide or delete them. */
export function GalleryAdmin() {
  const photos = useQuery(adminGalleryQuery);
  const addPhoto = useAddGalleryPhoto();
  const updatePhoto = useUpdateGalleryPhoto();
  const deletePhoto = useDeleteGalleryPhoto();
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<GalleryPhoto | null>(null);
  // Bumped after each upload so the upload form starts fresh (empty file picker and caption).
  const [uploadRound, setUploadRound] = useState(0);

  // Each switch moves focus to the new view's heading, for keyboard and screen-reader users.
  const viewRef = useRef<HTMLDivElement>(null);
  const focusLater = usePendingFocus();
  const show = (next: View, message = "") => {
    setNotice(message);
    setView(next);
    focusLater(() => viewRef.current?.querySelector("h2"));
  };

  const upload = async (file: File, details: PhotoDetails) => {
    const saved = await addPhoto.mutateAsync({ file, details });
    setUploadRound((n) => n + 1);
    show(
      { kind: "list" },
      saved.published
        ? "Photo added. It's now on the gallery page."
        : "Photo saved. It's hidden from the website for now.",
    );
  };

  const saveEdit = async (photo: GalleryPhoto, details: PhotoDetails) => {
    const saved = await updatePhoto.mutateAsync({ id: photo.id, details });
    show({ kind: "list" }, `Saved “${saved.caption}”.`);
  };

  const remove = async (photo: GalleryPhoto) => {
    await deletePhoto.mutateAsync(photo);
    setNotice(`Deleted “${photo.caption}”.`);
  };

  return (
    <div className="space-y-6">
      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>

      <div ref={viewRef}>
        {view.kind === "edit" ? (
          <PhotoForm
            title="Edit photo"
            initialValues={photoToForm(view.photo)}
            existingPhotoUrl={mediaUrl(view.photo.photo_path)}
            onSave={(data) => saveEdit(view.photo, data)}
            onCancel={() => show({ kind: "list" })}
          />
        ) : (
          <div className="space-y-10">
            <div className="space-y-2">
              <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
                Gallery photos
              </h2>
              <p className="text-ink-soft">
                Photos you upload here appear first on the gallery page. The photos already built
                into the website stay as they are; this list is only for new uploads.
              </p>
            </div>

            <PhotoForm
              key={uploadRound}
              title="Upload a photo"
              headingLevel="h3"
              initialValues={emptyPhotoForm()}
              onSave={(data, file) => (file ? upload(file, data) : Promise.resolve())}
            />

            <section aria-labelledby="gallery-uploads-heading" className="space-y-4">
              <h3 id="gallery-uploads-heading" className="text-lg font-semibold">
                Uploaded photos{photos.data && ` (${photos.data.length})`}
              </h3>
              <QueryView query={photos} loadingText="Loading photos…">
                {(rows) =>
                  rows.length === 0 ? (
                    <p className="text-ink-soft">No photos uploaded yet.</p>
                  ) : (
                    <PhotoGrid
                      photos={rows}
                      onEdit={(photo) => show({ kind: "edit", photo })}
                      onDelete={setToDelete}
                    />
                  )
                }
              </QueryView>
            </section>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this photo?"
        description={
          <>
            “{toDelete?.caption}” will be removed from the website for good. This can't be undone.
          </>
        }
        confirmLabel="Delete photo"
        onConfirm={() => (toDelete ? remove(toDelete) : Promise.resolve())}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
