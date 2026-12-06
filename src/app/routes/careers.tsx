import { Briefcase, MapPin } from "lucide-react";
import { PageHeader } from "~/components/layout/page-header";
import { EmptyState, SectionHeading } from "~/components/shared/misc";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { Badge } from "~/components/ui/primitives";
import { ApplyButtons } from "~/features/careers/apply-buttons";
import { useCareersJobs } from "~/features/careers/use-careers-jobs";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Careers — NGO Jobs",
    description:
      "Work with Sahas Welfare Society. Open roles in education, community health and communications, plus internships.",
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

export default function Careers() {
  // The site's own roles, replaced in the browser by jobs published from /admin.
  const jobs = useCareersJobs();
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
                {jobs.map((job) => (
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
                      <BulletList title="Responsibilities" items={job.responsibilities} />
                      <BulletList title="Requirements" items={job.requirements} />
                      <ApplyButtons job={job} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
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

/** A titled bullet list; left out when a database job has no items for it. */
function BulletList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h3 className="text-ink mt-5 font-sans text-base font-bold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {items.map((item, i) => (
          // Lines can repeat, so the index keeps keys unique.
          <li key={`${i}-${item}`}>{item}</li>
        ))}
      </ul>
    </>
  );
}
