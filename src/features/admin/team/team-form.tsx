import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { TEAM_GROUPS } from "~/features/team/members";
import { deletePhoto, mediaUrl, uploadPhoto } from "~/lib/supabase/media";
import { usePendingFocus } from "../use-pending-focus";
import { PhotoField, type PhotoChoice } from "./photo-field";
import { teamFormSchema, type TeamFormData, type TeamFormInput } from "./team-form-schema";

interface TeamFormProps {
  /** Heading, e.g. "Add a person" or "Edit person". */
  title: string;
  initialValues: TeamFormInput;
  /** Storage path of the saved photo, or null. */
  currentPhotoPath: string | null;
  /**
   * Save the person with this photo path (new, unchanged or null). Throw to show an error;
   * the form stays open.
   */
  onSave: (data: TeamFormData, photoPath: string | null) => Promise<void>;
  onCancel: () => void;
}

type FieldName = Exclude<keyof TeamFormInput, "published">;

/** Add or edit a person on /about/team, with an optional photo. */
export function TeamForm({
  title,
  initialValues,
  currentPhotoPath,
  onSave,
  onCancel,
}: TeamFormProps) {
  const [photo, setPhoto] = useState<PhotoChoice>({ kind: "keep" });
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TeamFormInput, unknown, TeamFormData>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: initialValues,
  });

  const submit = handleSubmit(async (data) => {
    setSaveError("");
    let uploaded: string | null = null;
    try {
      if (photo.kind === "new") {
        setUploading(true);
        uploaded = await uploadPhoto(photo.file, "team");
        setUploading(false);
      }
      const photoPath =
        photo.kind === "new" ? uploaded : photo.kind === "remove" ? null : currentPhotoPath;
      await onSave(data, photoPath);
    } catch (error) {
      setUploading(false);
      // The person wasn't saved, so don't leave the new photo unused in storage.
      if (uploaded) void deletePhoto(uploaded).catch(() => undefined);
      setSaveError(error instanceof Error ? error.message : "Could not save this person.");
      focusLater(() => errorRef.current);
    }
  });

  /** Shared props for a text-like control. */
  const control = (name: FieldName, describedBy: string | undefined) => ({
    id: `team-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": describedBy,
    ...register(name),
  });

  return (
    <form onSubmit={submit} noValidate aria-label={title} className="space-y-8">
      <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
        {title}
      </h2>

      <fieldset className="border-line bg-surface grid gap-5 rounded-2xl border p-4 sm:grid-cols-2 sm:p-6">
        <legend className="text-brand px-2 text-sm font-bold tracking-[0.08em] uppercase">
          About this person
        </legend>
        <Field id="team-name" label="Name" required error={errors.name?.message}>
          {(d) => <Input maxLength={80} autoComplete="off" {...control("name", d)} />}
        </Field>
        <Field
          id="team-role"
          label="Role or title"
          required
          error={errors.role?.message}
          hint="e.g. “Treasurer” or “Head of Programs”"
        >
          {(d) => <Input maxLength={80} {...control("role", d)} />}
        </Field>
        <Field id="team-group" label="Group" required error={errors.group?.message}>
          {(d) => (
            <Select {...control("group", d)}>
              {TEAM_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          id="team-sortOrder"
          label="Order"
          required
          error={errors.sortOrder?.message}
          hint="Lower numbers show first within the group (0 to 10000)."
        >
          {(d) => (
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              {...control("sortOrder", d)}
            />
          )}
        </Field>
        <Field
          id="team-bio"
          label="Short bio"
          error={errors.bio?.message}
          hint="Optional. Two or three sentences, up to 400 characters."
          className="sm:col-span-2"
        >
          {(d) => <Textarea className="min-h-24" maxLength={400} {...control("bio", d)} />}
        </Field>
        <Field
          id="team-linkedin"
          label="LinkedIn link"
          error={errors.linkedin?.message}
          hint="Optional."
          className="sm:col-span-2"
        >
          {(d) => (
            <Input
              type="url"
              inputMode="url"
              placeholder="https://www.linkedin.com/in/…"
              {...control("linkedin", d)}
            />
          )}
        </Field>
        <PhotoField
          name={watch("name")}
          currentUrl={currentPhotoPath ? mediaUrl(currentPhotoPath) : ""}
          choice={photo}
          onChange={setPhoto}
        />
        <div className="sm:col-span-2">
          <label className="bg-muted inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-brand)]"
              aria-describedby="team-published-hint"
              {...register("published")}
            />
            Show on the website
          </label>
          <p id="team-published-hint" className="text-ink-soft mt-1.5 text-xs">
            Untick to hide this person without deleting them.
          </p>
        </div>
      </fieldset>

      <p aria-live="polite" className="text-ink-soft text-sm">
        {uploading ? "Uploading photo…" : isSubmitting && "Saving…"}
      </p>
      {saveError && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="text-danger text-sm font-medium outline-none"
        >
          {saveError}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" variant="brand" disabled={isSubmitting || uploading}>
          Save person
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
