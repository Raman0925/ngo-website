import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { ACTIVITY_LABELS, STATUS_LABELS } from "~/features/drives/shared";
import type { DriveStatus } from "~/lib/supabase/database.types";
import { driveFormSchema, type DriveFormData, type DriveFormInput } from "./drive-form-schema";
import { usePendingFocus } from "./use-pending-focus";

/** What each status means, shown under the Status box. */
export const STATUS_HINTS: Record<DriveStatus, string> = {
  draft: "Only staff see it.",
  published: "On the website; people can register.",
  cancelled: "Shown as cancelled. Message the registered volunteers.",
  completed: "Shown in Past drives with its results.",
};

interface DriveFormProps {
  /** Heading, e.g. "New drive" or "Edit drive". */
  title: string;
  initialValues: DriveFormInput;
  /** Show the "Results" fields. Off for a new drive: there are no results yet. */
  showResults: boolean;
  /** Save the drive. Throw to show an error; the form stays open. */
  onSave: (data: DriveFormData) => Promise<void>;
  onCancel: () => void;
}

type FieldName = keyof DriveFormInput;

/** Create or edit a drive. Dates and times are India time. */
export function DriveForm({ title, initialValues, showResults, onSave, onCancel }: DriveFormProps) {
  const [saveError, setSaveError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DriveFormInput, unknown, DriveFormData>({
    resolver: zodResolver(driveFormSchema),
    defaultValues: initialValues,
  });

  const submit = handleSubmit(async (data) => {
    setSaveError("");
    try {
      await onSave(data);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the drive.");
      focusLater(() => errorRef.current);
    }
  });

  /** Shared props for a text-like control. */
  const control = (name: FieldName, describedBy: string | undefined) => ({
    id: `drive-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": describedBy,
    ...register(name),
  });
  const errorOf = (name: FieldName) => (errors[name] as FieldError | undefined)?.message;

  return (
    <form onSubmit={submit} noValidate aria-label={title} className="space-y-8">
      <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
        {title}
      </h2>

      <Section legend="Drive details">
        <Field
          id="drive-title"
          label="Title"
          required
          error={errorOf("title")}
          className="sm:col-span-2"
        >
          {(d) => <Input {...control("title", d)} />}
        </Field>
        <Field id="drive-activity" label="Activity" required error={errorOf("activity")}>
          {(d) => (
            <Select {...control("activity", d)}>
              {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field
          id="drive-status"
          label="Status"
          required
          error={errorOf("status")}
          hint={STATUS_HINTS[watch("status")]}
        >
          {(d) => (
            <Select {...control("status", d)}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </Section>

      <Section legend="When (India time)">
        <Field
          id="drive-date"
          label="Date"
          required
          error={errorOf("date")}
          className="sm:col-span-2"
        >
          {(d) => <Input type="date" {...control("date", d)} />}
        </Field>
        <Field id="drive-startTime" label="Start time" required error={errorOf("startTime")}>
          {(d) => <Input type="time" {...control("startTime", d)} />}
        </Field>
        <Field id="drive-endTime" label="End time" required error={errorOf("endTime")}>
          {(d) => <Input type="time" {...control("endTime", d)} />}
        </Field>
      </Section>

      <Section legend="Where">
        <Field
          id="drive-place"
          label="Place"
          required
          error={errorOf("place")}
          hint="Short name, e.g. “Sector 10 park”"
        >
          {(d) => <Input {...control("place", d)} />}
        </Field>
        <Field id="drive-meetingPoint" label="Meeting point" error={errorOf("meetingPoint")}>
          {(d) => <Input {...control("meetingPoint", d)} />}
        </Field>
        <Field
          id="drive-address"
          label="Address"
          error={errorOf("address")}
          className="sm:col-span-2"
        >
          {(d) => <Input autoComplete="off" {...control("address", d)} />}
        </Field>
        <Field
          id="drive-mapsUrl"
          label="Google Maps link"
          error={errorOf("mapsUrl")}
          className="sm:col-span-2"
        >
          {(d) => (
            <Input
              type="url"
              inputMode="url"
              placeholder="https://maps.app.goo.gl/…"
              {...control("mapsUrl", d)}
            />
          )}
        </Field>
      </Section>

      <Section legend="For volunteers">
        <Field
          id="drive-whatToBring"
          label="What to bring"
          error={errorOf("whatToBring")}
          className="sm:col-span-2"
        >
          {(d) => <Input {...control("whatToBring", d)} />}
        </Field>
        <Field
          id="drive-description"
          label="Description"
          error={errorOf("description")}
          className="sm:col-span-2"
        >
          {(d) => <Textarea {...control("description", d)} />}
        </Field>
        <Field
          id="drive-capacity"
          label="Capacity (people)"
          error={errorOf("capacity")}
          hint="Leave empty for no limit."
        >
          {(d) => (
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              {...control("capacity", d)}
            />
          )}
        </Field>
      </Section>

      {showResults && (
        <Section legend="Results (after the drive)">
          <Field id="drive-attendedCount" label="People who came" error={errorOf("attendedCount")}>
            {(d) => (
              <Input type="number" inputMode="numeric" min={0} {...control("attendedCount", d)} />
            )}
          </Field>
          <Field
            id="drive-saplingsPlanted"
            label="Saplings planted"
            error={errorOf("saplingsPlanted")}
          >
            {(d) => (
              <Input type="number" inputMode="numeric" min={0} {...control("saplingsPlanted", d)} />
            )}
          </Field>
          <Field
            id="drive-resultSummary"
            label="Summary"
            error={errorOf("resultSummary")}
            className="sm:col-span-2"
          >
            {(d) => <Textarea className="min-h-24" {...control("resultSummary", d)} />}
          </Field>
        </Section>
      )}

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
          Save drive
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Section({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="border-line bg-surface rounded-2xl border p-4 sm:p-6">
      <legend className="text-brand px-2 text-sm font-bold tracking-[0.08em] uppercase">
        {legend}
      </legend>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
