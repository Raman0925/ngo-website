import { BadgeCheck, FileCheck2, Lock, Newspaper, PieChart } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { ImpactLadder } from "~/components/sections/blocks";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { faqs, fundUtilisation } from "~/content/misc";
import { pressClippings } from "~/content/press";
import { site } from "~/content/site";
import { DonateWidget } from "~/features/donate/donate-widget";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, faqLd, seo } from "~/lib/seo";

const donorFaqs = faqs.filter((f) => f.group === "Donations" || f.group === "Tax & 80G");

export function meta() {
  return seo({
    title: "Donate to an NGO in India — 80G Tax Benefit",
    description:
      "Donate to Sahas Welfare Society by UPI or bank transfer and save tax under Section 80G. Give once or monthly to fund plantation drives, free health camps, clean-ups, road safety and animal care.",
    path: ROUTES.donate,
    image: "donateHands",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Donate", path: ROUTES.donate },
      ]),
      faqLd(donorFaqs),
    ],
  });
}

const trust = [
  {
    Icon: BadgeCheck,
    title: "80G & 12A registered",
    text: "Tax-exempt, government-registered society",
  },
  {
    Icon: PieChart,
    title: `${fundUtilisation[0]?.value ?? 86}% to programs`,
    text: "Audited accounts published every year",
  },
  { Icon: Lock, title: "Pay securely", text: "Directly from your own UPI or banking app" },
  {
    Icon: Newspaper,
    title: "Work you can check",
    text: `Our drives have been reported in local newspapers ${pressClippings.length} times`,
  },
];

export default function Donate() {
  const reg = site.registration;
  return (
    <>
      <PageHeader
        eyebrow="Donate"
        title="Your gift plants trees, runs free health camps and makes our roads safer"
        intro="Our volunteers give their time. Your donation pays for the saplings, medicines, clean-up kits and pothole material they need. Give once or every month, and save tax under Section 80G."
        image="donateHands"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Donate", path: ROUTES.donate },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <DonateWidget />
          <div className="space-y-10">
            <Reveal>
              <h2 className="text-(length:--text-h3) font-semibold">Why give to Sahas?</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {trust.map(({ Icon, title, text }) => (
                  <li
                    key={title}
                    className="border-line shadow-soft rounded-2xl border bg-white p-5"
                  >
                    <Icon aria-hidden className="text-brand size-7" />
                    <p className="mt-3 font-semibold">{title}</p>
                    <p className="text-ink-soft mt-1 text-sm">{text}</p>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <div className="bg-brand-soft/70 rounded-2xl p-6">
                <h2 className="flex items-center gap-2 text-(length:--text-h3) font-semibold">
                  <FileCheck2 aria-hidden className="text-brand size-6" />
                  Save tax with 80G
                </h2>
                <ul className="text-ink mt-4 space-y-3">
                  <li>
                    Donations to Sahas qualify for a <strong>50% deduction</strong> under Section
                    80G of the Income Tax Act, if you file under the <strong>old tax regime</strong>
                    .
                  </li>
                  <li>Example: donate ₹10,000 in the 30% slab and you save about ₹1,500 in tax.</li>
                  <li>
                    Share your <strong>name as per PAN, PAN and address</strong> so we can report
                    your donation in Form 10BD.
                  </li>
                  <li>
                    You'll get a receipt within 7 working days, and your{" "}
                    <strong>Form 10BE certificate by 31 May</strong> after the financial year ends.
                  </li>
                  <li>
                    Cash donations above ₹2,000 are not eligible — please use UPI or bank transfer.
                  </li>
                </ul>
                <p className="text-ink-soft mt-4 text-xs">
                  {[
                    reg.eightyG && `80G No. ${reg.eightyG}`,
                    reg.twelveA && `12A No. ${reg.twelveA}`,
                    reg.pan && `PAN ${reg.pan}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {(reg.eightyG || reg.twelveA || reg.pan) && ". "}
                  <Link to={ROUTES.transparency} className="text-brand font-semibold underline">
                    View certificates
                  </Link>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="bg-white">
        <ImpactLadder />
      </div>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr]">
          <SectionHeading
            eyebrow="Donor FAQ"
            title="Questions about giving"
            intro={
              <>
                Can't find your answer?{" "}
                <Link to={ROUTES.contact} className="text-brand font-semibold underline">
                  Contact us
                </Link>{" "}
                or see all{" "}
                <Link to={ROUTES.faq} className="text-brand font-semibold underline">
                  FAQs
                </Link>
                .
              </>
            }
          />
          <Accordion type="single" collapsible>
            {donorFaqs.map((f) => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent>{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
