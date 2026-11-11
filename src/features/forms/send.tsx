import { Mail, MessageCircle } from "lucide-react";
import type { BaseSyntheticEvent, InputHTMLAttributes } from "react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { formatMessage, mailtoUrl, whatsappUrl, type MessageFields } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";

export type Channel = "whatsapp" | "email";

/** Read which submit button was pressed (WhatsApp or Email). Defaults to WhatsApp. */
export function channelOf(event?: BaseSyntheticEvent): Channel {
  const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
  return submitter instanceof HTMLButtonElement && submitter.value === "email" ? "email" : "whatsapp";
}

/**
 * Returns a function that sends a pre-filled message via WhatsApp or email,
 * then takes the visitor to the thank-you page.
 */
export function useSendMessage() {
  const navigate = useNavigate();
  return (subject: string, fields: MessageFields, channel: Channel, isBot = false) => {
    if (isBot) {
      navigate(ROUTES.thankYou);
      return;
    }
    const text = formatMessage(subject, fields);
    if (channel === "whatsapp") {
      window.open(whatsappUrl(text), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = mailtoUrl(`${subject} — ${site.shortName} website`, text);
    }
    window.setTimeout(() => navigate(`${ROUTES.thankYou}?via=${channel}`), 400);
  };
}

/** The pair of submit buttons shown at the end of every form. */
export function SendButtons({ disabled, whatsappLabel = "Send on WhatsApp" }: { disabled?: boolean; whatsappLabel?: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button type="submit" name="channel" value="whatsapp" variant="whatsapp" size="lg" disabled={disabled}>
        <MessageCircle aria-hidden />
        {whatsappLabel}
      </Button>
      <Button type="submit" name="channel" value="email" variant="secondary" size="lg" disabled={disabled}>
        <Mail aria-hidden />
        Send by Email
      </Button>
    </div>
  );
}

/** Hidden honeypot input for spam bots. */
export function Honeypot(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}

export function FormNote() {
  return (
    <p className="text-xs text-ink-soft">
      Your message opens in WhatsApp or your email app, pre-filled — just press send. We reply within 2 working days. See our{" "}
      <a href="/privacy" className="underline">
        privacy policy
      </a>
      .
    </p>
  );
}
