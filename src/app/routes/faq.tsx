import { MessageCircle } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Button } from "~/components/ui/button";
import { faqs } from "~/content/misc";
import { site } from "~/content/site";
import { whatsappUrl } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, faqLd, seo } from "~/lib/seo";
import type { Faq } from "~/types";

export function meta() {
  return seo({
    title: "FAQ — Donations, 80G Tax Benefit & Volunteering",
    description:
      "Answers to common questions about donating to Sahas Welfare Society, 80G tax deduction and Form 10BE, volunteering, and our registration.",
    path: ROUTES.faq,
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "FAQ", path: ROUTES.faq },
      ]),
      faqLd(faqs),
    ],
  });
}

const groups: Faq["group"][] = ["Donations", "Tax & 80G", "Volunteering", "General"];
const anchor = (g: string) => g.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function FaqPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help centre"
        title="Frequently asked questions"
        intro="Everything you need to know about giving, tax benefits and getting involved."
        crumbs={[
          { name: "Home", path: "/" },
          { name: "FAQ", path: ROUTES.faq },
        ]}
      />
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {groups.map((g) => (
                <li key={g}>
                  <a
                    href={`#${anchor(g)}`}
                    className="bg-muted hover:bg-brand-soft hover:text-brand block rounded-full px-4 py-2 text-sm font-semibold"
                  >
                    {g}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-12">
            {groups.map((g) => (
              <section
                key={g}
                id={anchor(g)}
                aria-labelledby={`${anchor(g)}-h`}
                className="scroll-mt-28"
              >
                <h2 id={`${anchor(g)}-h`} className="text-(length:--text-h3) font-semibold">
                  {g}
                </h2>
                <Accordion type="multiple" className="mt-4">
                  {faqs
                    .filter((f) => f.group === g)
                    .map((f) => (
                      <AccordionItem key={f.question} value={f.question}>
                        <AccordionTrigger>{f.question}</AccordionTrigger>
                        <AccordionContent>{f.answer}</AccordionContent>
                      </AccordionItem>
                    ))}
                </Accordion>
              </section>
            ))}
            <div className="bg-brand-soft/70 rounded-2xl p-6">
              <h2 className="font-sans text-lg font-bold">Still have a question?</h2>
              <p className="text-ink-soft mt-1">
                We're happy to help — usually within a few hours on working days.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button asChild variant="whatsapp">
                  <a
                    href={whatsappUrl(`Hello ${site.name}, I have a question:`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden /> Ask on WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
                <Button asChild variant="secondary">
                  <Link to={ROUTES.contact}>Contact form</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
