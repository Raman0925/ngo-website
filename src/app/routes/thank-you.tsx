import { CheckCircle2, Home, Mail, MessageCircle } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { whatsappUrl } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";
import { seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Thank you",
    description: `Thank you for contacting ${site.name}.`,
    path: ROUTES.thankYou,
    noindex: true,
  });
}

export default function ThankYou() {
  const [params] = useSearchParams();
  const via = params.get("via") === "email" ? "email" : "whatsapp";
  return (
    <section className="container-page section text-center">
      <CheckCircle2 aria-hidden className="text-success mx-auto size-16" />
      <h1 className="mt-6 text-(length:--text-h1) font-semibold">Thank you for reaching out!</h1>
      <p className="text-ink-soft mx-auto mt-4 max-w-xl text-(length:--text-lead)">
        {via === "whatsapp"
          ? "Your message has opened in WhatsApp, already filled in. Just press send there and it will reach our team."
          : "Your message has opened in your email app, already filled in. Just press send there and it will reach our team."}
      </p>
      <div className="border-line shadow-soft mx-auto mt-8 max-w-xl rounded-2xl border bg-white p-6 text-left">
        <p className="font-semibold">Didn't see it open?</p>
        <ul className="text-ink-soft mt-3 space-y-3">
          <li className="flex gap-3">
            <MessageCircle aria-hidden className="text-brand mt-0.5 size-5 shrink-0" />
            <span>
              WhatsApp us directly at{" "}
              <a
                className="text-brand font-semibold underline"
                href={whatsappUrl(`Hello ${site.name}!`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.contact.phone}
              </a>
            </span>
          </li>
          <li className="flex gap-3">
            <Mail aria-hidden className="text-brand mt-0.5 size-5 shrink-0" />
            <span>
              Email{" "}
              <a
                className="text-brand font-semibold underline"
                href={`mailto:${site.contact.email}`}
              >
                {site.contact.email}
              </a>
            </span>
          </li>
        </ul>
        <p className="text-ink-soft mt-4 text-sm">We usually reply within 2 working days.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary">
          <Link to={ROUTES.home}>
            <Home aria-hidden /> Back to homepage
          </Link>
        </Button>
        <Button asChild>
          <Link to={ROUTES.stories}>Read stories from our drives</Link>
        </Button>
      </div>
    </section>
  );
}
