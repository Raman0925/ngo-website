import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { usePendingFocus } from "../use-pending-focus";
import {
  JOB_TYPES,
  jobFormSchema,
  MAX_LINE_LENGTH,
  MAX_LIST_ITEMS,
  type JobFormData,
  type JobFormInput,
} from "./job-form-schema";

interface JobFormProps {
  /** Heading, e.g. "New job" or "Edit job". */
  title: string;
  initialValues: JobFormInput;
  /** Save the job. Throw to show an error; the form stays open. */
  onSave: (data: JobFormData) => Promise<void>;
  onCancel: () => void;
}

type FieldName = Exclude<keyof JobFormInput, "published">;

const LINES_HINT = `One per line, up to ${MAX_LIST_ITEMS} lines of ${MAX_LINE_LENGTH} characters.`;

/** Create or edit a job opening on /careers. */
export function JobForm({ title, initialValues, onSave, onCancel }: JobFormProps) {
  const [saveError, setSaveError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormInput, unknown, JobFormData>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: initialValues,
  });

  const submit = handleSubmit(async (data) => {
    setSaveError("");
    try {
      await onSave(data);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the job.");
      focusLater(() => errorRef.current);
    }
  });

  /** Shared props for a text-like control. */
  const control = (name: FieldName, describedBy: string | undefined) => ({
    id: `job-${name}`,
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
          Job details
        </legend>
        <Field
          id="job-title"
          label="Job title"
          required
          error={errors.title?.message}
          className="sm:col-span-2"
        >
          {(d) => <Input maxLength={120} {...control("title", d)} />}
        </Field>
        <Field
          id="job-location"
          label="Location"
          required
          error={errors.location?.message}
          hint="e.g. “Rohtak” or “Haryana / Remote”"
        >
          {(d) => <Input maxLength={80} {...control("location", d)} />}
        </Field>
        <Field id="job-type" label="Type" required error={errors.type?.message}>
          {(d) => (
            <Select {...control("type", d)}>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          id="job-summary"
          label="Summary"
          required
          error={errors.summary?.message}
          hint="A sentence or two about the role. Up to 400 characters."
          className="sm:col-span-2"
        >
          {(d) => <Textarea className="min-h-24" maxLength={400} {...control("summary", d)} />}
        </Field>
        <Field
          id="job-responsibilities"
          label="Responsibilities"
          error={errors.responsibilities?.message}
          hint={LINES_HINT}
          className="sm:col-span-2"
        >
          {(d) => <Textarea {...control("responsibilities", d)} />}
        </Field>
        <Field
          id="job-requirements"
          label="Requirements"
          error={errors.requirements?.message}
          hint={LINES_HINT}
          className="sm:col-span-2"
        >
          {(d) => <Textarea {...control("requirements", d)} />}
        </Field>
        <Field
          id="job-applyUrl"
          label="Apply link"
          error={errors.applyUrl?.message}
          hint="Optional: a form link (https://…) or an email link (mailto:…). Leave empty to use our usual WhatsApp and email buttons."
          className="sm:col-span-2"
        >
          {(d) => (
            <Input
              type="url"
              inputMode="url"
              placeholder="https://… or mailto:…"
              {...control("applyUrl", d)}
            />
          )}
        </Field>
        <div className="sm:col-span-2">
          <label className="bg-muted inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-brand)]"
              aria-describedby="job-published-hint"
              {...register("published")}
            />
            Show on the website
          </label>
          <p id="job-published-hint" className="text-ink-soft mt-1.5 text-xs">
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
          Save job
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
