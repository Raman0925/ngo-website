import { Check, Copy, Download, ExternalLink as ExternalIcon, Mail, Phone } from "lucide-react";
import { useState } from "react";
import type { Route } from "./+types/media";
import { PageHeader } from "~/components/layout/page-header";
import { ExternalLink, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { press } from "~/content/misc";
import { site } from "~/content/site";
import { team } from "~/content/team";
import { formatDate } from "~/lib/format";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Media & Press", path: "/media" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Media & Press — Coverage, Press Releases and Brand Kit",
    description:
      "Press coverage, press releases, logos, brand colours and boilerplate for Sahas Welfare Society, plus our media contact for interviews and field visits.",
    path: "/media",
    jsonLd: [breadcrumbLd(crumbs)],
  });

const swatches = [
  { name: "Deep Teal (primary)", hex: "#0F5257" },
  { name: "Saffron (action)", hex: "#C2410C" },
  { name: "Marigold", hex: "#F2B84B" },
  { name: "Warm Cream", hex: "#FFFBF5" },
  { name: "Ink", hex: "#1C1917" },
];

const pressReleases = [
  {
    date: "2026-10-02",
    title: "Sahas Welfare Society launches Cycles for Girls to keep 500 girls in secondary school",
  },
  {
    date: "2026-07-20",
    title: "1,200 volunteers plant 15,000 native saplings across 12 Hisar villages in one weekend",
  },
  {
    date: "2026-04-12",
    title: "Sahas releases 2025–26 annual report: 75,000+ lives reached across four states",
  },
];

const boilerplate = `${site.name} is a registered non-profit founded in ${site.founded} and headquartered in ${site.contact.address.city}, ${site.contact.address.state}. It works with underserved rural and urban communities on education, health and nutrition, women's livelihoods and the environment, and has reached more than 75,000 people across 180 villages and settlements. ${site.name} holds 12A, 80G and CSR-1 registrations. Learn more at ${site.url.replace(/^https?:\/\//, "")}.`;

export default function Media() {
  const [copied, setCopied] = useState(false);
  const contact = team.find((m) => m.role.startsWith("Partnerships"));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(boilerplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <>
      <PageHeader
        title="Media & Press"
        eyebrow="Newsroom"
        intro="Resources for journalists, partners and anyone telling the story of our work."
        crumbs={crumbs}
      />

      <section className="section">
        <div className="container-page grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading title="In the news" />
            <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white shadow-soft">
              {press.map((p) => (
                <li key={p.title} className="p-6">
                  <p className="text-sm text-ink-soft">
                    <span className="font-semibold text-accent">{p.outlet}</span> · <time dateTime={p.date}>{formatDate(p.date)}</time>
                  </p>
                  <ExternalLink href={p.url} className="mt-1 inline-flex items-start gap-2 font-display text-lg font-semibold hover:text-brand">
                    {p.title}
                    <ExternalIcon aria-hidden className="mt-1.5 size-4 shrink-0" />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading title="Press releases" />
            <ul className="mt-8 space-y-4">
              {pressReleases.map((r) => (
                <li key={r.title} className="rounded-2xl border border-line bg-white p-6 shadow-soft">
                  <time dateTime={r.date} className="text-sm text-ink-soft">
                    {formatDate(r.date)}
                  </time>
                  <p className="mt-1 font-semibold">{r.title}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading
            title="Brand kit"
            intro="Please use our logo and colours as provided. Do not stretch, recolour or add effects to the logo."
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="flex items-center gap-6 rounded-2xl border border-line bg-bg p-8">
                <img src="/favicon/favicon.svg" alt="Sahas Welfare Society logo mark" width={96} height={96} className="size-24" />
                <div>
                  <p className="font-display text-2xl font-semibold text-brand">Sahas Welfare Society</p>
                  <p className="text-sm text-ink-soft">{site.tagline}</p>
                </div>
              </div>
              <Button asChild variant="brand">
                <a href="/documents/sahas-brand-kit.zip" download>
                  <Download aria-hidden /> Download brand kit (logos, colours, photos)
                </a>
              </Button>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {swatches.map((s) => (
                  <li key={s.hex} className="overflow-hidden rounded-xl border border-line">
                    <div className="h-16" style={{ background: s.hex }} aria-hidden />
                    <div className="p-3 text-sm">
                      <p className="font-semibold">{s.name}</p>
                      <p className="font-mono text-ink-soft">{s.hex}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold">Boilerplate</h3>
              <p className="mt-4 rounded-2xl border border-line bg-bg p-6 leading-relaxed">{boilerplate}</p>
              <Button type="button" variant="secondary" className="mt-4" onClick={copy}>
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Copied" : "Copy boilerplate"}
              </Button>
              <span aria-live="polite" className="sr-only">
                {copied ? "Boilerplate copied to clipboard" : ""}
              </span>

              <h3 className="mt-12 text-xl font-semibold">Media contact</h3>
              <div className="mt-4 rounded-2xl border border-line bg-white p-6 shadow-soft">
                <p className="font-semibold">{contact?.name ?? "Communications team"}</p>
                <p className="text-sm text-ink-soft">{contact?.role ?? "Communications"}</p>
                <p className="mt-4 flex items-center gap-2 text-sm">
                  <Mail aria-hidden className="size-4 text-accent" />
                  <a href={`mailto:${site.contact.email}?subject=Media%20enquiry`} className="text-brand underline">
                    {site.contact.email}
                  </a>
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <Phone aria-hidden className="size-4 text-accent" />
                  <a href={site.contact.phoneHref} className="text-brand underline">
                    {site.contact.phone}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
