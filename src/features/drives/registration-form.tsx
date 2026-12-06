import { zodResolver } from "@hookform/resolvers/zod";
import type { User } from "@supabase/supabase-js";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { Field, Input, Select } from "~/components/ui/field";
import { Honeypot } from "~/features/forms/send";
import { ROUTES } from "~/lib/routes";
import { myLatestRegistration } from "./api";
import { nameFromMetadata, spotsLeftLabel } from "./helpers";
import { useRegisterForDrive } from "./queries";
import { registrationErrorMessage, registrationSchema, type RegistrationValues } from "./shared";

/** The shared schema plus a honeypot field that real visitors never see. */
const formSchema = registrationSchema.extend({ website: z.string().optional() });
type FormValues = z.infer<typeof formSchema>;

const MAX_PARTY_SIZE = 10;

/** 1..10, or fewer when only a few spots are left. */
function partySizes(spotsLeft: number | null): number[] {
  const max = Math.min(MAX_PARTY_SIZE, spotsLeft ?? MAX_PARTY_SIZE);
  return Array.from({ length: Math.max(1, max) }, (_, i) => i + 1);
}

interface RegistrationFormProps {
  driveId: string;
  /** Spots still free, or null when the drive has no limit. */
  spotsLeft: number | null;
  /** The signed-in volunteer, used to prefill their details. */
  user: User | null;
  onRegistered: (values: RegistrationValues) => void;
}

export function RegistrationForm({
  driveId,
  spotsLeft,
  user,
  onRegistered,
}: RegistrationFormProps) {
  const id = useId();
  const registration = useRegisterForDrive();
  const [serverError, setServerError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", phone: "", area: "", partySize: 1, website: "" },
  });

  // Signed in: prefill from Google and from their last registration. Only empty fields are
  // filled, so nothing the visitor already typed is overwritten.
  const userId = user?.id;
  const googleName = nameFromMetadata(user?.user_metadata);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    const fill = (values: Partial<Pick<FormValues, "name" | "phone" | "area">>) => {
      for (const [field, value] of Object.entries(values) as [keyof typeof values, string][]) {
        if (value && !getValues(field)) setValue(field, value);
      }
    };
    fill({ name: googleName });
    myLatestRegistration(userId)
      .then((saved) => active && saved && fill(saved))
      .catch(() => {
        // Prefill is only a convenience; the visitor can still type their details.
      });
    return () => {
      active = false;
    };
  }, [userId, googleName, getValues, setValue]);

  // Move focus to the error so screen reader and keyboard users notice it.
  useEffect(() => {
    if (serverError) errorRef.current?.focus();
  }, [serverError]);

  const onSubmit = handleSubmit(async ({ website, ...values }) => {
    setServerError("");
    // Bots fill the hidden field: pretend it worked without saving anything.
    if (website) return onRegistered(values);
    try {
      await registration.mutateAsync({ driveId, values });
      onRegistered(values);
    } catch (error) {
      setServerError(registrationErrorMessage(error));
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative space-y-5"
      aria-label="Register for this drive"
    >
      <Field id={`${id}-name`} label="Your name" required error={errors.name?.message}>
        {(d) => (
          <Input
            id={`${id}-name`}
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={d}
            {...register("name")}
          />
        )}
      </Field>
      <Field
        id={`${id}-phone`}
        label="Mobile number"
        required
        hint="10-digit mobile number. We'll only use it for drive updates."
        error={errors.phone?.message}
      >
        {(d) => (
          <Input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            aria-invalid={!!errors.phone}
            aria-describedby={d}
            {...register("phone")}
          />
        )}
      </Field>
      <div className="grid gap-5 sm:grid-cols-[1fr_10rem]">
        <Field id={`${id}-area`} label="Your area (optional)" error={errors.area?.message}>
          {(d) => (
            <Input
              id={`${id}-area`}
              autoComplete="address-level3"
              aria-invalid={!!errors.area}
              aria-describedby={d}
              {...register("area")}
            />
          )}
        </Field>
        <Field
          id={`${id}-party`}
          label="How many people?"
          hint={
            spotsLeft !== null && spotsLeft < MAX_PARTY_SIZE
              ? `Only ${spotsLeftLabel(spotsLeft)}`
              : undefined
          }
          error={errors.partySize?.message}
        >
          {(d) => (
            <Select id={`${id}-party`} aria-describedby={d} {...register("partySize")}>
              {partySizes(spotsLeft).map((n) => (
                <option key={n} value={n}>
                  {n === 1 ? "Just me" : n}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Honeypot {...register("website")} />
      {serverError && (
        <p
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="bg-accent-soft text-danger rounded-xl p-4 text-sm font-medium focus:outline-none"
        >
          {serverError}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Registering…" : "Register"}
      </Button>
      <p className="text-ink-soft text-xs">
        No account needed. See our{" "}
        <a href="/privacy" className="underline">
          privacy policy
        </a>
        .
      </p>
      {!user && (
        <p className="text-ink-soft text-sm">
          Joined before?{" "}
          <Link to={ROUTES.account} className="text-brand font-semibold underline">
            Sign in with Google
          </Link>{" "}
          to fill this in.
        </p>
      )}
    </form>
  );
}
