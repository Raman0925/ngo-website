import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { volunteerSchema, type VolunteerValues } from "./schemas";
import { channelOf, FormNote, Honeypot, SendButtons, useSendMessage } from "./send";

const roles = volunteerSchema.shape.role.options;
const availability = volunteerSchema.shape.availability.options;

export function VolunteerForm() {
  const send = useSendMessage();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VolunteerValues>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: { email: "", role: "Shiksha Kendra tutor", availability: "Weekends" },
  });

  const onSubmit = handleSubmit((v, e) =>
    send(
      "Volunteer application",
      {
        Name: v.name,
        Phone: v.phone,
        Email: v.email,
        City: v.city,
        "Preferred role": v.role,
        Availability: v.availability,
        "Skills / experience": v.skills,
      },
      channelOf(e),
      Boolean(v.website),
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5" aria-label="Volunteer application">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="v-name" label="Full name" required error={errors.name?.message}>
          {(d) => <Input id="v-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={d} {...register("name")} />}
        </Field>
        <Field id="v-phone" label="Mobile number" required error={errors.phone?.message}>
          {(d) => (
            <Input id="v-phone" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={d} {...register("phone")} />
          )}
        </Field>
        <Field id="v-email" label="Email (optional)" error={errors.email?.message}>
          {(d) => <Input id="v-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={d} {...register("email")} />}
        </Field>
        <Field id="v-city" label="City" required error={errors.city?.message}>
          {(d) => <Input id="v-city" autoComplete="address-level2" aria-invalid={!!errors.city} aria-describedby={d} {...register("city")} />}
        </Field>
        <Field id="v-role" label="How would you like to help?" required>
          {(d) => (
            <Select id="v-role" aria-describedby={d} {...register("role")}>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="v-availability" label="Availability" required>
          {(d) => (
            <Select id="v-availability" aria-describedby={d} {...register("availability")}>
              {availability.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field id="v-skills" label="Skills or experience (optional)" hint="e.g. teaching, design, nursing, photography">
        {(d) => <Textarea id="v-skills" className="min-h-24" aria-describedby={d} {...register("skills")} />}
      </Field>
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-[var(--color-brand)]"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? "v-consent-error" : undefined}
            {...register("consent")}
          />
          <span>I am 18 or older and agree to follow the Sahas safeguarding code of conduct.</span>
        </label>
        {errors.consent && (
          <p id="v-consent-error" role="alert" className="mt-1 text-sm font-medium text-danger">
            {errors.consent.message}
          </p>
        )}
      </div>
      <Honeypot {...register("website")} />
      <SendButtons disabled={isSubmitting} />
      <FormNote />
    </form>
  );
}
