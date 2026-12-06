import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "~/components/ui/button";
import { Field, Input, Select } from "~/components/ui/field";
import { usePendingFocus } from "../use-pending-focus";
import { ROLE_LABELS } from "./api";
import {
  addStaffSchema,
  emptyAddStaffForm,
  type AddStaffData,
  type AddStaffInput,
} from "./add-staff-schema";

interface AddStaffFormProps {
  /** Give the person the role. Throw to show an error; the form keeps what was typed. */
  onAdd: (data: AddStaffData) => Promise<void>;
}

/** Email + role. The person must already have an account on the site. */
export function AddStaffForm({ onAdd }: AddStaffFormProps) {
  const [addError, setAddError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const focusLater = usePendingFocus();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddStaffInput, unknown, AddStaffData>({
    resolver: zodResolver(addStaffSchema),
    defaultValues: emptyAddStaffForm(),
  });

  const submit = handleSubmit(async (data) => {
    setAddError("");
    try {
      await onAdd(data);
      reset(emptyAddStaffForm());
    } catch (error) {
      setAddError(error instanceof Error ? error.message : "Could not add them. Please try again.");
      focusLater(() => errorRef.current);
    }
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-labelledby="add-staff-heading"
      className="border-line bg-surface space-y-5 rounded-2xl border p-4 sm:p-6"
    >
      <h3 id="add-staff-heading" className="text-lg font-semibold">
        Add staff
      </h3>
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <Field
          id="staff-email"
          label="Email"
          required
          error={errors.email?.message}
          hint="They must have signed in once on this site with Google (Sign in → Continue with Google)."
        >
          {(d) => (
            <Input
              id="staff-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={d}
              {...register("email")}
            />
          )}
        </Field>
        <Field id="staff-role" label="Role" required error={errors.role?.message}>
          {(d) => (
            <Select id="staff-role" aria-describedby={d} {...register("role")}>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {addError && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="text-danger text-sm font-medium outline-none"
        >
          {addError}
        </p>
      )}
      <Button type="submit" variant="brand" disabled={isSubmitting}>
        <UserPlus aria-hidden />
        {isSubmitting ? "Adding…" : "Add staff"}
      </Button>
    </form>
  );
}
