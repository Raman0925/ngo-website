import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { PageHeader } from "~/components/layout/page-header";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { ContactForm } from "~/features/forms/contact-form";
import { whatsappUrl } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, organizationLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Contact Us",
    description: `Contact ${site.name} in Rohtak, Haryana. Call or WhatsApp ${site.contact.phone}, email ${site.contact.email}, or send us a message.`,
    path: ROUTES.contact,
    jsonLd: [
      organizationLd(),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Contact", path: ROUTES.contact },
      ]),
    ],
  });
}

export default function Contact() {
  const a = site.contact.address;
  const items = [
    {
      Icon: MessageCircle,
      label: "WhatsApp",
      value: site.contact.phone,
      href: whatsappUrl(`Hello ${site.name}!`),
      external: true,
    },
    {
      Icon: Phone,
      label: "Call",
      value: site.contact.phone,
      href: site.contact.phoneHref,
      external: false,
    },
    {
      Icon: Mail,
      label: "Email",
      value: site.contact.email,
      href: `mailto:${site.contact.email}`,
      external: false,
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="We'd love to hear from you"
        intro="Questions about donating, volunteering or partnering? Send us a message — we reply within 2 working days."
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: ROUTES.contact },
        ]}
      />
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-8">
            <ul className="space-y-3">
              {items.map(({ Icon, label, value, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="border-line shadow-soft hover:border-brand flex items-center gap-4 rounded-2xl border bg-white p-4 transition-colors"
                  >
                    <span className="bg-brand-soft text-brand flex size-12 shrink-0 items-center justify-center rounded-full">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span>
                      <span className="text-ink-soft block text-sm">{label}</span>
                      <span className="block font-semibold break-all">{value}</span>
                    </span>
                    {external && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>

            <div className="border-line shadow-soft rounded-2xl border bg-white p-5">
              <h2 className="flex items-center gap-2 font-sans text-base font-bold">
                <MapPin aria-hidden className="text-accent size-5" /> Office address
              </h2>
              <address className="text-ink-soft mt-2 not-italic">
                {site.name}
                <br />
                {a.street}, {a.city}
                <br />
                {a.state} {a.postalCode}, {a.country}
              </address>
              <h2 className="mt-5 flex items-center gap-2 font-sans text-base font-bold">
                <Clock aria-hidden className="text-accent size-5" /> Office hours
              </h2>
              <p className="text-ink-soft mt-2">{site.contact.hours}</p>
            </div>

            {/* Static "map" — no API key. Links to Google Maps. */}
            <a
              href={site.contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group border-line bg-brand-soft shadow-soft relative block aspect-[16/10] overflow-hidden rounded-2xl border"
              aria-label={`Open ${site.name} office location in Google Maps (opens in a new tab)`}
            >
              <svg
                viewBox="0 0 400 250"
                className="absolute inset-0 h-full w-full"
                aria-hidden
                preserveAspectRatio="xMidYMid slice"
              >
                <rect width="400" height="250" fill="#e3f0ef" />
                <path d="M0 80h400M0 170h400M120 0v250M280 0v250" stroke="#fff" strokeWidth="14" />
                <path
                  d="M0 125c80-20 150 30 230 0s120-30 170-10"
                  stroke="#fff"
                  strokeWidth="8"
                  fill="none"
                />
                <rect x="140" y="95" width="60" height="55" rx="6" fill="#cfe4e1" />
                <rect x="300" y="190" width="70" height="40" rx="6" fill="#cfe4e1" />
                <rect x="20" y="10" width="80" height="55" rx="6" fill="#d8ead2" />
              </svg>
              <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
                <MapPin aria-hidden className="fill-accent size-12 text-white drop-shadow-lg" />
              </span>
              <span className="text-brand shadow-soft group-hover:bg-brand absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold transition-colors group-hover:text-white">
                <Navigation aria-hidden className="size-4" /> Open in Google Maps
              </span>
            </a>
          </div>

          <div className="border-line shadow-lift rounded-3xl border bg-white p-6 sm:p-8">
            <h2 className="font-sans text-xl font-bold">Send us a message</h2>
            <p className="text-ink-soft mt-1 mb-6 text-sm">Fields marked * are required.</p>
            <ContactForm />
            <div className="border-line mt-8 border-t pt-6">
              <Button asChild variant="whatsapp" className="w-full sm:w-auto">
                <a
                  href={whatsappUrl(`Hello ${site.name}!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle aria-hidden /> Or just chat with us on WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
