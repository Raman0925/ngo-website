import { Check, Copy, Download, Instagram, Mail, Newspaper, Phone } from "lucide-react";
import { useState } from "react";
import type { Route } from "./+types/media";
import { PageHeader } from "~/components/layout/page-header";
import { ExternalLink, SectionHeading } from "~/components/shared/misc";
import { PressWall } from "~/features/press/press-wall";
import { Button } from "~/components/ui/button";
import { pressClippings, pressOutlets } from "~/content/press";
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
      "Newspaper coverage of Sahas Welfare Society in Dainik Bhaskar, Punjab Kesari, Amar Ujala and Haribhoomi, plus press releases, our logo, brand colours and media contact.",
    path: "/media",
    jsonLd: [breadcrumbLd(crumbs)],
  });

const swatches = [
  { name: "Logo Forest Green", hex: "#1F6040" },
  { name: "Logo Leaf Green", hex: "#8CAF4B" },
  { name: "Deep Teal (primary)", hex: "#0F5257" },
  { name: "Saffron (action)", hex: "#C2410C" },
  { name: "Marigold", hex: "#F2B84B" },
  { name: "Warm Cream", hex: "#FFFBF5" },
  { name: "Ink", hex: "#1C1917" },
];

const pressReleases = [
  {
    date: "2026-10-25",
    title:
      "Sahas volunteers clean Sahas Chowk in IMT Rohtak and care for the saplings planted there",
  },
  {
    date: "2026-10-11",
    title: "Free health camp in Morkheri village: 127 villagers examined and given free medicines",
  },
  {
    date: "2026-10-04",
    title: "Sahas volunteers fill dangerous potholes on the IMT road near the stadium",
  },
  {
    date: "2026-09-06",
    title: "Free health camp at the Suncity Road labour chowk checks about 170 daily-wage workers",
  },
];

const boilerplate = `${site.name} (SAHAS — Spreading Around Happiness And Smiles) is a volunteer-led non-profit founded in ${site.founded} in ${site.contact.address.city}, ${site.contact.address.state}. Its members run plantation and clean-up drives, free health camps, road-safety campaigns and animal-care work, and its work has been covered by Dainik Bhaskar, Punjab Kesari, Amar Ujala and Haribhoomi. Learn more at ${site.url.replace(/^https?:\/\//, "")} or on Instagram @sahas_welfare_society.`;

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

      <section id="in-the-news" className="section scroll-mt-24">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="In the news"
              title="Our work in the newspapers"
              intro={`${pressClippings.length} reports from ${pressOutlets.join(", ")}. Tap any clipping to read it in full.`}
            />
            <Button asChild variant="secondary">
              <ExternalLink href={site.social.instagram}>
                <Instagram aria-hidden /> Follow on Instagram
              </ExternalLink>
            </Button>
          </div>
          <PressWall clippings={pressClippings} className="mt-10" />
        </div>
      </section>

      <section className="section bg-bg pt-0">
        <div className="container-page">
          <SectionHeading title="Press releases" />
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {pressReleases.map((r) => (
              <li
                key={r.title}
                className="border-line shadow-soft flex gap-4 rounded-2xl border bg-white p-6"
              >
                <Newspaper aria-hidden className="text-accent mt-1 size-5 shrink-0" />
                <div>
                  <time dateTime={r.date} className="text-ink-soft text-sm">
                    {formatDate(r.date)}
                  </time>
                  <p className="mt-1 font-semibold">{r.title}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading
            title="Brand kit"
            intro="Please use our logo and colours as provided. Do not stretch, recolour or add effects to the logo."
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div className="min-w-0 space-y-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="border-line flex min-w-0 items-center justify-center rounded-2xl border bg-white p-6 sm:p-8">
                  <img
                    src="/brand/sahas-logo.webp"
                    alt="Sahas — Empowering the Community logo"
                    width={640}
                    height={394}
                    className="h-auto w-full max-w-sm min-w-0"
                  />
                </div>
                <div className="bg-brand-dark flex items-center justify-center rounded-2xl p-6">
                  <span className="rounded-2xl bg-white p-3">
                    <img
                      src="/brand/sahas-mark.webp"
                      alt="Sahas tree mark"
                      width={256}
                      height={277}
                      className="h-24 w-auto"
                    />
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="brand">
                  <a href="/brand/sahas-logo.png" download="sahas-logo.png">
                    <Download aria-hidden /> Logo (PNG, transparent)
                  </a>
                </Button>
                <Button asChild variant="secondary">
                  <a href="/brand/sahas-mark.png" download="sahas-mark.png">
                    <Download aria-hidden /> Tree mark (PNG)
                  </a>
                </Button>
                <Button asChild variant="ghost">
                  <a href="/documents/sahas-brand-kit.zip" download>
                    <Download aria-hidden /> Full brand kit
                  </a>
                </Button>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {swatches.map((s) => (
                  <li key={s.hex} className="border-line overflow-hidden rounded-xl border">
                    <div className="h-16" style={{ background: s.hex }} aria-hidden />
                    <div className="p-3 text-sm">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-ink-soft font-mono">{s.hex}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-semibold">Boilerplate</h3>
              <p className="border-line bg-bg mt-4 rounded-2xl border p-6 leading-relaxed">
                {boilerplate}
              </p>
              <Button type="button" variant="secondary" className="mt-4" onClick={copy}>
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Copied" : "Copy boilerplate"}
              </Button>
              <span aria-live="polite" className="sr-only">
                {copied ? "Boilerplate copied to clipboard" : ""}
              </span>

              <h3 className="mt-12 text-xl font-semibold">Media contact</h3>
              <div className="border-line shadow-soft mt-4 rounded-2xl border bg-white p-6">
                <p className="font-semibold">{contact?.name ?? "Communications team"}</p>
                <p className="text-ink-soft text-sm">{contact?.role ?? "Communications"}</p>
                <p className="mt-4 flex items-center gap-2 text-sm">
                  <Mail aria-hidden className="text-accent size-4" />
                  <a
                    href={`mailto:${site.contact.email}?subject=Media%20enquiry`}
                    className="text-brand underline"
                  >
                    {site.contact.email}
                  </a>
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <Phone aria-hidden className="text-accent size-4" />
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
