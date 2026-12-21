import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { partnerSchema, type PartnerValues } from "./schemas";
import { channelOf, FormNote, Honeypot, SendButtons, useSendMessage } from "./send";

const interests = partnerSchema.shape.interest.options;
const budgets = partnerSchema.shape.budget.options;

export function PartnerForm({ subject = "Partnership / CSR enquiry" }: { subject?: string }) {
  const send = useSendMessage();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PartnerValues>({
    resolver: zodResolver(partnerSchema),
    defaultValues: { interest: "CSR project", budget: "Not decided" },
  });

  const onSubmit = handleSubmit((v, e) =>
    send(
      subject,
      {
        Name: v.name,
        Organisation: v.organisation,
        Designation: v.designation,
        Phone: v.phone,
        Email: v.email,
        Interest: v.interest,
        "Indicative budget": v.budget,
        Message: v.message,
      },
      channelOf(e),
      Boolean(v.website),
    ),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative space-y-5"
      aria-label="Partnership enquiry"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="p-name" label="Your name" required error={errors.name?.message}>
          {(d) => (
            <Input
              id="p-name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={d}
              {...register("name")}
            />
          )}
        </Field>
        <Field id="p-org" label="Organisation" required error={errors.organisation?.message}>
          {(d) => (
            <Input
              id="p-org"
              autoComplete="organization"
              aria-invalid={!!errors.organisation}
              aria-describedby={d}
              {...register("organisation")}
            />
          )}
        </Field>
        <Field id="p-designation" label="Designation">
          {(d) => (
            <Input
              id="p-designation"
              autoComplete="organization-title"
              aria-describedby={d}
              {...register("designation")}
            />
          )}
        </Field>
        <Field id="p-phone" label="Mobile number" required error={errors.phone?.message}>
          {(d) => (
            <Input
              id="p-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={!!errors.phone}
              aria-describedby={d}
              {...register("phone")}
            />
          )}
        </Field>
        <Field
          id="p-email"
          label="Work email"
          required
          error={errors.email?.message}
          className="sm:col-span-2"
        >
          {(d) => (
            <Input
              id="p-email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={d}
              {...register("email")}
            />
          )}
        </Field>
        <Field id="p-interest" label="Area of interest" required>
          {(d) => (
            <Select id="p-interest" aria-describedby={d} {...register("interest")}>
              {interests.map((i) => (
                <option key={i}>{i}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="p-budget" label="Indicative budget">
          {(d) => (
            <Select id="p-budget" aria-describedby={d} {...register("budget")}>
              {budgets.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field id="p-message" label="Tell us about your goals (optional)">
        {(d) => <Textarea id="p-message" aria-describedby={d} {...register("message")} />}
      </Field>
      <Honeypot {...register("website")} />
      <SendButtons disabled={isSubmitting} />
      <FormNote />
    </form>
  );
}
