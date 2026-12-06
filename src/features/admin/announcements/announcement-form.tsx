import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Textarea } from "~/components/ui/field";
import { usePendingFocus } from "../use-pending-focus";
import {
  announcementFormSchema,
  type AnnouncementFormData,
  type AnnouncementFormInput,
} from "./announcement-form-schema";

interface AnnouncementFormProps {
  /** Heading, e.g. "New announcement" or "Edit announcement". */
  title: string;
  initialValues: AnnouncementFormInput;
  /** Save it. Throw to show an error; the form stays open. */
  onSave: (data: AnnouncementFormData) => Promise<void>;
  onCancel: () => void;
}

type TextField = Exclude<keyof AnnouncementFormInput, "published">;

/** Create or edit an announcement for the home page. */
export function AnnouncementForm({
  title,
  initialValues,
  onSave,
  onCancel,
}: AnnouncementFormProps) {
  const [saveError, setSaveError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnnouncementFormInput, unknown, AnnouncementFormData>({
    resolver: zodResolver(announcementFormSchema),
    defaultValues: initialValues,
  });

  const submit = handleSubmit(async (data) => {
    setSaveError("");
    try {
      await onSave(data);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the announcement.");
      focusLater(() => errorRef.current);
    }
  });

  /** Shared props for a text-like control. */
  const control = (name: TextField, describedBy: string | undefined) => ({
    id: `announcement-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": describedBy,
    ...register(name),
  });

  return (
    <form onSubmit={submit} noValidate aria-label={title} className="space-y-6">
      <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
        {title}
      </h2>

      <fieldset className="border-line bg-surface grid gap-5 rounded-2xl border p-4 sm:grid-cols-2 sm:p-6">
        <legend className="text-brand px-2 text-sm font-bold tracking-[0.08em] uppercase">
          Shown on the home page
        </legend>
        <Field
          id="announcement-title"
          label="Title"
          required
          error={errors.title?.message}
          className="sm:col-span-2"
        >
          {(d) => <Input maxLength={120} {...control("title", d)} />}
        </Field>
        <Field
          id="announcement-message"
          label="Message"
          required
          error={errors.message?.message}
          hint="A few short sentences (up to 600 characters)."
          className="sm:col-span-2"
        >
          {(d) => <Textarea maxLength={600} {...control("message", d)} />}
        </Field>
        <Field
          id="announcement-linkUrl"
          label="Button link"
          error={errors.linkUrl?.message}
          hint="Optional. A page on this site like /events, or a full link starting with https://"
        >
          {(d) => <Input inputMode="url" placeholder="/events" {...control("linkUrl", d)} />}
        </Field>
        <Field
          id="announcement-linkLabel"
          label="Button text"
          error={errors.linkLabel?.message}
          hint="Needed with a link, e.g. “Register now”."
        >
          {(d) => <Input maxLength={40} {...control("linkLabel", d)} />}
        </Field>
        <Field
          id="announcement-showUntil"
          label="Show until"
          error={errors.showUntil?.message}
          hint="Optional. It disappears from the website after this day (India time)."
        >
          {(d) => <Input type="date" {...control("showUntil", d)} />}
        </Field>
        <div className="space-y-1.5 sm:pt-7">
          <label className="bg-muted flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-brand)]"
              aria-describedby="announcement-published-hint"
              {...register("published")}
            />
            Show on the website
          </label>
          <p id="announcement-published-hint" className="text-ink-soft text-xs">
            Leave it unticked to save a draft only staff can see.
          </p>
        </div>
      </fieldset>

      <p aria-live="polite" className="text-ink-soft text-sm">
        {isSubmitting && "Saving…"}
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
        <Button type="submit" variant="brand" disabled={isSubmitting}>
          Save announcement
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
