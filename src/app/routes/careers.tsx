import { Briefcase, Mail, MapPin, MessageCircle } from "lucide-react";
import { PageHeader } from "~/components/layout/page-header";
import { EmptyState, SectionHeading } from "~/components/shared/misc";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { jobs } from "~/content/misc";
import { formatMessage, mailtoUrl, whatsappUrl } from "~/lib/contact-links";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Careers — NGO Jobs in Rohtak, Haryana",
    description:
      "Work with Sahas Welfare Society. Open roles in education, community health and communications in Rohtak, Haryana, plus internships.",
    path: ROUTES.careers,
    image: "digitalSkills",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Get Involved", path: ROUTES.getInvolved },
        { name: "Careers", path: ROUTES.careers },
      ]),
    ],
  });
}

const culture = [
  { title: "Rooted in community", text: "Most of our team comes from the districts we work in." },
  {
    title: "Learning every day",
    text: "Monthly training, mentorship and a learning budget for every staff member.",
  },
  {
    title: "Fair and safe",
    text: "Fair pay, health insurance, POSH and safeguarding policies for all.",
  },
];

function applyMessage(title: string) {
  return formatMessage(`Job application: ${title}`, {
    Name: "____",
    Phone: "____",
    "Current role / education": "____",
    "Why I'm interested": "____",
  });
}

export default function Careers() {
  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Build a career that changes lives"
        intro="Join a team of 60+ people working at the grassroots across Haryana."
        image="digitalSkills"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Get Involved", path: ROUTES.getInvolved },
          { name: "Careers", path: ROUTES.careers },
        ]}
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <SectionHeading eyebrow="Culture" title="Why work with us" />
            <ul className="mt-8 space-y-6">
              {culture.map((c) => (
                <li key={c.title}>
                  <h3 className="text-lg font-semibold">{c.title}</h3>
                  <p className="text-ink-soft mt-1">{c.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-(length:--text-h3) font-semibold">
              Open positions ({jobs.length})
            </h2>
            {jobs.length === 0 ? (
              <EmptyState title="No open roles right now">
                Message us your CV anyway — we'll keep it on file.
              </EmptyState>
            ) : (
              <Accordion
                type="single"
                collapsible
                className="border-line shadow-soft mt-6 rounded-2xl border bg-white px-6"
              >
                {jobs.map((job) => {
                  const msg = applyMessage(job.title);
                  return (
                    <AccordionItem key={job.slug} value={job.slug} className="last:border-b-0">
                      <AccordionTrigger>
                        <span>
                          <span className="block text-lg">{job.title}</span>
                          <span className="text-ink-soft mt-1 flex flex-wrap items-center gap-2 text-sm font-normal">
                            <Badge>{job.type}</Badge>
                            <span className="flex items-center gap-1">
                              <MapPin aria-hidden className="size-3.5" /> {job.location}
                            </span>
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <p className="text-ink">{job.summary}</p>
                        <h3 className="text-ink mt-5 font-sans text-base font-bold">
                          Responsibilities
                        </h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {job.responsibilities.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                        <h3 className="text-ink mt-5 font-sans text-base font-bold">
                          Requirements
                        </h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {job.requirements.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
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
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            )}
            <p className="text-ink-soft mt-6 flex items-center gap-2 text-sm">
              <Briefcase aria-hidden className="size-4" />
              Don't see a fit? Send us your CV anyway — we'll reach out when a role opens.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
