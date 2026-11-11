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
      <CheckCircle2 aria-hidden className="mx-auto size-16 text-success" />
      <h1 className="mt-6 text-(length:--text-h1) font-semibold">Thank you for reaching out!</h1>
      <p className="mx-auto mt-4 max-w-xl text-(length:--text-lead) text-ink-soft">
        {via === "whatsapp"
          ? "Your message has opened in WhatsApp, already filled in. Just press send there and it will reach our team."
          : "Your message has opened in your email app, already filled in. Just press send there and it will reach our team."}
      </p>
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-line bg-white p-6 text-left shadow-soft">
        <p className="font-semibold">Didn't see it open?</p>
        <ul className="mt-3 space-y-3 text-ink-soft">
          <li className="flex gap-3">
            <MessageCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
            <span>
              WhatsApp us directly at{" "}
              <a className="font-semibold text-brand underline" href={whatsappUrl(`Hello ${site.name}!`)} target="_blank" rel="noopener noreferrer">
                {site.contact.phone}
              </a>
            </span>
          </li>
          <li className="flex gap-3">
            <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
            <span>
              Email{" "}
              <a className="font-semibold text-brand underline" href={`mailto:${site.contact.email}`}>
                {site.contact.email}
              </a>
            </span>
          </li>
        </ul>
        <p className="mt-4 text-sm text-ink-soft">We usually reply within 2 working days.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary">
          <Link to={ROUTES.home}>
            <Home aria-hidden /> Back to homepage
          </Link>
        </Button>
        <Button asChild>
          <Link to={ROUTES.stories}>Read stories of change</Link>
        </Button>
      </div>
    </section>
  );
}
