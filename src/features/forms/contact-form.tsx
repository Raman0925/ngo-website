import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field, Input, Select, Textarea } from "~/components/ui/field";
import { contactSchema, type ContactValues } from "./schemas";
import { channelOf, FormNote, Honeypot, SendButtons, useSendMessage } from "./send";

const subjects = contactSchema.shape.subject.options;

export function ContactForm({ defaultSubject }: { defaultSubject?: ContactValues["subject"] }) {
  const send = useSendMessage();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: defaultSubject ?? "General enquiry", email: "" },
  });

  const onSubmit = handleSubmit((v, e) =>
    send(
      `Website enquiry: ${v.subject}`,
      { Name: v.name, Phone: v.phone, Email: v.email, Subject: v.subject, Message: v.message },
      channelOf(e),
      Boolean(v.website),
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-name" label="Full name" required error={errors.name?.message}>
          {(d) => (
            <Input
              id="c-name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={d}
              {...register("name")}
            />
          )}
        </Field>
        <Field id="c-phone" label="Mobile number" required error={errors.phone?.message}>
          {(d) => (
            <Input
              id="c-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={!!errors.phone}
              aria-describedby={d}
              {...register("phone")}
            />
          )}
        </Field>
        <Field id="c-email" label="Email (optional)" error={errors.email?.message}>
          {(d) => (
            <Input
              id="c-email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={d}
              {...register("email")}
            />
          )}
        </Field>
        <Field id="c-subject" label="Subject" required error={errors.subject?.message}>
          {(d) => (
            <Select id="c-subject" aria-describedby={d} {...register("subject")}>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field id="c-message" label="Your message" required error={errors.message?.message}>
        {(d) => (
          <Textarea
            id="c-message"
            aria-invalid={!!errors.message}
            aria-describedby={d}
            {...register("message")}
          />
        )}
      </Field>
      <Honeypot {...register("website")} />
      <SendButtons disabled={isSubmitting} />
      <FormNote />
    </form>
  );
}
