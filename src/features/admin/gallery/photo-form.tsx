import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Select } from "~/components/ui/field";
import { GALLERY_ALBUMS } from "~/features/gallery/albums";
import { ACCEPTED_PHOTO_TYPES, photoProblem } from "~/lib/supabase/media";
import { FormError } from "../form-error";
import { PublishedCheckbox } from "../published-checkbox";
import { useObjectUrl } from "../use-object-url";
import { photoFormSchema, type PhotoFormData, type PhotoFormInput } from "./photo-form-schema";

interface PhotoFormProps {
  /** Heading, e.g. "Upload a photo" or "Edit photo". */
  title: string;
  /** h3 when the form sits inside the list; h2 when it is the whole view. */
  headingLevel?: "h2" | "h3";
  initialValues: PhotoFormInput;
  /**
   * Editing: the URL of the photo being edited. It is shown but can't be replaced.
   * Leave out for a new upload, which shows the file picker instead.
   */
  existingPhotoUrl?: string;
  /** Save. `file` is the chosen photo (always set for a new upload, null when editing). */
  onSave: (data: PhotoFormData, file: File | null) => Promise<void>;
  onCancel?: () => void;
}

/** Upload a new gallery photo, or edit the caption, album and visibility of one. */
export function PhotoForm({
  title,
  headingLevel: Heading = "h2",
  initialValues,
  existingPhotoUrl,
  onSave,
  onCancel,
}: PhotoFormProps) {
  const isNew = existingPhotoUrl === undefined;
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [saveError, setSaveError] = useState("");
  const preview = useObjectUrl(file);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PhotoFormInput, unknown, PhotoFormData>({
    resolver: zodResolver(photoFormSchema),
    defaultValues: initialValues,
  });

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;
    // Catch the wrong type or size now, before anything is uploaded.
    const problem = chosen ? photoProblem(chosen) : "";
    setFileError(problem);
    setFile(chosen && !problem ? chosen : null);
  };

  const save = handleSubmit(async (data) => {
    if (isNew && !file) return;
    setSaveError("");
    try {
      await onSave(data, file);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the photo.");
    }
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    // Check the file alongside the other fields, so every problem shows at once.
    if (isNew && !file && !fileError) setFileError("Choose a photo to upload.");
    return save(event);
  };

  const captionError = errors.caption?.message;
  const albumError = errors.album?.message;
  const busyLabel = isNew ? "Uploading…" : "Saving…";
  const buttonLabel = isNew ? "Upload photo" : "Save photo";

  return (
    <form onSubmit={submit} noValidate aria-label={title} className="space-y-6">
      <Heading tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
        {title}
      </Heading>

      <div className="border-line bg-surface grid gap-5 rounded-2xl border p-4 sm:grid-cols-2 sm:p-6">
        {isNew ? (
          <Field
            id="photo-file"
            label="Photo"
            required
            error={fileError}
            hint="A JPG, PNG or WebP photo. Big photos are made smaller automatically."
            className="sm:col-span-2"
          >
            {(d) => (
              <Input
                id="photo-file"
                type="file"
                accept={ACCEPTED_PHOTO_TYPES.join(",")}
                aria-invalid={Boolean(fileError)}
                aria-describedby={d}
                onChange={chooseFile}
                className="py-2"
              />
            )}
          </Field>
        ) : null}
        {(preview || existingPhotoUrl) && (
          <img
            src={preview || existingPhotoUrl}
            alt={isNew ? "Preview of the chosen photo" : "The photo being edited"}
            className="max-h-64 w-auto rounded-xl object-contain sm:col-span-2"
          />
        )}

        <Field
          id="photo-caption"
          label="Caption"
          required
          error={captionError}
          hint="3–160 characters. Also read out to people using screen readers, so say what's in the photo."
          className="sm:col-span-2"
        >
          {(d) => (
            <Input
              id="photo-caption"
              aria-invalid={Boolean(captionError)}
              aria-describedby={d}
              {...register("caption")}
            />
          )}
        </Field>
        <Field id="photo-album" label="Album" required error={albumError}>
          {(d) => (
            <Select
              id="photo-album"
              aria-invalid={Boolean(albumError)}
              aria-describedby={d}
              {...register("album")}
            >
              {GALLERY_ALBUMS.map((album) => (
                <option key={album} value={album}>
                  {album}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <PublishedCheckbox
          idPrefix="photo"
          hint="Untick to keep it hidden for now."
          registration={register("published")}
          className="self-end"
        />
      </div>

      <p aria-live="polite" className="text-ink-soft text-sm">
        {isSubmitting && busyLabel}
      </p>
      <FormError message={saveError} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" variant="brand" disabled={isSubmitting}>
          {isSubmitting ? busyLabel : buttonLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
