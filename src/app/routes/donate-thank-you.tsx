import { FileCheck2, Heart, Mail, Receipt } from "lucide-react";
import { Link } from "react-router";
import { ShareButtons } from "~/components/shared/share-buttons";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { hasTaxApproval } from "~/lib/credentials";
import { ROUTES } from "~/lib/routes";
import { seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Thank you for your donation",
    description: `Thank you for supporting ${site.name}.`,
    path: ROUTES.donateThanks,
    noindex: true,
  });
}

const steps = [
  {
    Icon: Mail,
    title: "Share your details",
    text: "If you haven't already, send us your name, address and transaction reference on WhatsApp or email.",
  },
  {
    Icon: Receipt,
    title: "Receipt within 7 working days",
    text: "We'll send a donation receipt to your WhatsApp or email.",
  },
  hasTaxApproval
    ? {
        Icon: FileCheck2,
        title: "Tax certificate after the year ends",
        text: "We report your donation to the Income Tax Department and send your certificate for your tax return.",
      }
    : {
        Icon: FileCheck2,
        title: "See your gift at work",
        text: "Follow our drives on Instagram and WhatsApp, or join the next one yourself.",
      },
];

export default function DonateThankYou() {
  return (
    <section className="container-page section">
      <div className="mx-auto max-w-3xl text-center">
        <Heart aria-hidden className="fill-accent text-accent mx-auto size-16" />
        <h1 className="mt-6 text-(length:--text-h1) font-semibold">
          Thank you for your generosity
        </h1>
        <p className="text-ink-soft mt-4 text-(length:--text-lead)">
          Your gift helps us plant and care for trees, run free health camps, clean up our city and
          make our roads safer. On behalf of every volunteer at Sahas — dhanyavaad.
        </p>
      </div>
      <ol className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
        {steps.map(({ Icon, title, text }, i) => (
          <li key={title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
            <span className="bg-brand-soft text-brand flex size-12 items-center justify-center rounded-full">
              <Icon aria-hidden className="size-6" />
            </span>
            <p className="text-accent mt-4 text-sm font-bold">Step {i + 1}</p>
            <h2 className="mt-1 font-sans text-lg font-bold">{title}</h2>
            <p className="text-ink-soft mt-2">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mx-auto mt-12 flex max-w-3xl flex-col items-center gap-6">
        <p className="font-semibold">Multiply your impact — ask friends to join you:</p>
        <ShareButtons path={ROUTES.donate} title={`I just donated to ${site.name}. Join me!`} />
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="secondary">
            <Link to={ROUTES.programs}>See the work you fund</Link>
          </Button>
          <Button asChild variant="brand">
            <Link to={ROUTES.fundraise}>Start a fundraiser</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
