import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MessageCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { cn } from "~/lib/cn";
import { updatesSchema, type UpdatesValues } from "./schemas";
import { channelOf, Honeypot, useSendMessage } from "./send";

export function UpdatesSignup({ tone = "light" }: { tone?: "light" | "dark" }) {
  const send = useSendMessage();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdatesValues>({ resolver: zodResolver(updatesSchema) });
  const dark = tone === "dark";
  const id = `updates-name-${tone}`;

  const onSubmit = handleSubmit((v, e) =>
    send("Please add me to Sahas updates", { Name: v.name }, channelOf(e), Boolean(v.website)),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="relative" aria-label="Get updates">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={id} className="sr-only">
          Your name
        </label>
        <input
          id={id}
          placeholder="Your name"
          autoComplete="name"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${id}-error` : undefined}
          className={cn(
            "h-12 min-w-0 rounded-full px-5 text-base focus:ring-2 focus:outline-none sm:flex-1",
            dark
              ? "focus:ring-gold bg-white/10 text-white placeholder:text-white/70"
              : "border-line text-ink focus:ring-brand/30 border bg-white",
          )}
          {...register("name")}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            value="whatsapp"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#128C4A] px-5 font-semibold text-white hover:bg-[#0e6e3a]"
          >
            <MessageCircle aria-hidden className="size-4" />
            WhatsApp
          </button>
          <button
            type="submit"
            value="email"
            className={cn(
              "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 font-semibold",
              dark
                ? "text-brand hover:bg-brand-soft bg-white"
                : "bg-brand hover:bg-brand-dark text-white",
            )}
          >
            <Mail aria-hidden className="size-4" />
            Email
          </button>
        </div>
      </div>
      {errors.name && (
        <p
          id={`${id}-error`}
          role="alert"
          className={cn("mt-2 text-sm font-medium", dark ? "text-gold" : "text-danger")}
        >
          {errors.name.message}
        </p>
      )}
      <Honeypot {...register("website")} />
    </form>
  );
}
