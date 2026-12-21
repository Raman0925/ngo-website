import { BarChart3, Building2, CheckCircle2, Download, Gift, Handshake, Users } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { LogoWall } from "~/components/sections/blocks";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { PartnerForm } from "~/features/forms/partner-form";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "CSR Partnerships — Partner with Our NGO",
    description:
      "Partner with Sahas Welfare Society for CSR under Section 135 & Schedule VII. CSR-1 registered, 12A/80G, audited accounts and quarterly impact reports. Health camps, plantation, clean-city, road-safety and animal-care projects.",
    path: ROUTES.partner,
    image: "volunteerTeam",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Get Involved", path: ROUTES.getInvolved },
        { name: "Partner with Us", path: ROUTES.partner },
      ]),
    ],
  });
}

const compliance = [
  site.registration.csr1 ? `CSR-1 registered (${site.registration.csr1})` : "CSR-1 registered",
  "12A and 80G approved; listed on NGO Darpan",
  "Three years of audited financial statements",
  "Projects aligned with Schedule VII (i), (ii), (iii), (iv), (x) and (xii)",
  "Quarterly progress reports with data and photographs",
  "Support for impact assessment and utilisation certificates",
];

const models = [
  {
    Icon: Building2,
    title: "CSR project",
    text: "Fund a full program in a defined geography — e.g. a series of free health camps or a plantation drive — with a clear budget and outcomes.",
  },
  {
    Icon: Users,
    title: "Employee volunteering",
    text: "Plantation, clean-up and bird-feeder drives for your teams.",
  },
  {
    Icon: Gift,
    title: "Cause-marketing & payroll giving",
    text: "Link a product or campaign to a cause, or let employees give monthly through payroll.",
  },
  {
    Icon: Handshake,
    title: "In-kind support",
    text: "Medicines and test strips for health camps, saplings and tools for drives, or pro-bono expertise.",
  },
];

export default function Partner() {
  return (
    <>
      <PageHeader
        eyebrow="Partner with us"
        title="CSR that you can see, measure and be proud of"
        intro="We help companies and foundations turn CSR budgets into lasting, measurable change in rural Haryana."
        image="volunteerTeam"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Get Involved", path: ROUTES.getInvolved },
          { name: "Partner with Us", path: ROUTES.partner },
        ]}
      >
        <Button asChild variant="light">
          <a href="/documents/sahas-csr-deck.pdf" download>
            <Download aria-hidden /> Download CSR deck (PDF)
          </a>
        </Button>
        <Button asChild>
          <a href="#enquire">Start a conversation</a>
        </Button>
        <Button asChild variant="outlineLight">
          <Link to={ROUTES.roadSafetyPartnership}>Road-safety proposal</Link>
        </Button>
      </PageHeader>

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading
              eyebrow="Compliance"
              title="Ready for Section 135"
              intro="Under the Companies Act, 2013, qualifying companies spend 2% of average net profits on CSR. We make compliance simple."
            />
            <ul className="mt-8 space-y-3">
              {compliance.map((c) => (
                <li key={c} className="flex gap-3">
                  <CheckCircle2 aria-hidden className="text-success mt-0.5 size-5 shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="bg-brand rounded-3xl p-8 text-white">
            <BarChart3 aria-hidden className="text-gold size-10" />
            <h3 className="mt-4 text-2xl font-semibold text-white">What partners receive</h3>
            <ul className="mt-6 space-y-3 text-white/90">
              <li>• A detailed proposal with budget, timeline and KPIs</li>
              <li>• A named relationship manager</li>
              <li>• Quarterly dashboards and an annual impact report</li>
              <li>• Field visits for your leadership and employees</li>
              <li>• Stories and photographs (with consent) for your CSR report</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section bg-muted/60">
        <div className="container-page">
          <SectionHeading
            eyebrow="Partnership models"
            title="Ways to work together"
            align="center"
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {models.map(({ Icon, title, text }) => (
              <li key={title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
                <Icon aria-hidden className="text-accent size-8" />
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="text-ink-soft mt-2 text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LogoWall />

      <section className="section" id="enquire">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading
            eyebrow="Enquire"
            title="Let's design a partnership"
            intro="Tell us about your goals. Our partnerships team will respond within 2 working days with ideas and a draft proposal."
          />
          <div className="border-line shadow-lift rounded-3xl border bg-white p-6 sm:p-8">
            <PartnerForm />
          </div>
        </div>
      </section>
    </>
  );
}
