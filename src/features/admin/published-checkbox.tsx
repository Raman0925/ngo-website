import type { UseFormRegisterReturn } from "react-hook-form";
import { cn } from "~/lib/cn";

interface PublishedCheckboxProps {
  /** Used for the hint's id, e.g. "job" → "job-published-hint". */
  idPrefix: string;
  /** One line under the checkbox, e.g. what unticking it does. */
  hint: string;
  /** The form's `register("published")`. */
  registration: UseFormRegisterReturn;
  className?: string;
}

/** The "Show on the website" checkbox shared by the admin forms. */
export function PublishedCheckbox({
  idPrefix,
  hint,
  registration,
  className,
}: PublishedCheckboxProps) {
  const hintId = `${idPrefix}-published-hint`;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="bg-muted inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 font-semibold">
        <input
          type="checkbox"
          className="accent-brand size-5"
          aria-describedby={hintId}
          {...registration}
        />
        Show on the website
      </label>
      <p id={hintId} className="text-ink-soft text-xs">
        {hint}
      </p>
    </div>
  );
}
