import { ExternalLink as ExternalLinkIcon, Mail, MessageCircle } from "lucide-react";
import { Button } from "~/components/ui/button";
import { formatMessage, mailtoUrl, whatsappUrl } from "~/lib/contact-links";
import type { CareerJob } from "./jobs";

function applyMessage(title: string) {
  return formatMessage(`Job application: ${title}`, {
    Name: "____",
    Phone: "____",
    "Current role / education": "____",
    "Why I'm interested": "____",
  });
}

/** How to apply: the job's own link when it has one, otherwise WhatsApp or email. */
export function ApplyButtons({ job }: { job: CareerJob }) {
  if (job.applyUrl) return <ApplyLink title={job.title} url={job.applyUrl} />;

  const msg = applyMessage(job.title);
  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="whatsapp">
          <a href={whatsappUrl(msg)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden /> Apply on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="secondary">
          <a href={mailtoUrl(`Application: ${job.title}`, msg)}>
            <Mail aria-hidden /> Apply by Email
          </a>
        </Button>
      </div>
      <p className="mt-3 text-xs">Please attach your CV in the chat or email.</p>
    </>
  );
}

function ApplyLink({ title, url }: { title: string; url: string }) {
  const isEmail = url.toLowerCase().startsWith("mailto:");
  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="brand">
          {isEmail ? (
            <a href={url}>
              <Mail aria-hidden /> Apply<span className="sr-only"> for {title} by email</span>
            </a>
          ) : (
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLinkIcon aria-hidden /> Apply
              <span className="sr-only"> for {title} (opens in a new tab)</span>
            </a>
          )}
        </Button>
      </div>
      {isEmail && <p className="mt-3 text-xs">Please attach your CV to the email.</p>}
    </>
  );
}
