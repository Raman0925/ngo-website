import { useState } from "react";
import { type MetaFunction, useParams } from "react-router";
import { NotFoundView } from "~/components/layout/not-found-view";
import { SectionHeading } from "~/components/shared/misc";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { pressClippings } from "~/content/press";
import { getProgram } from "~/content/programs";
import { getProject } from "~/content/projects";
import { ClippingReader } from "~/features/press/clipping-reader";
import {
  ProjectFacts,
  ProjectHelp,
  ProjectHero,
  ProjectIdea,
  ProjectStatus,
} from "~/features/projects/project-sections";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, faqLd, seo } from "~/lib/seo";
import type { Project } from "~/types";

/** Home › Programs › <program, if any> › <project> */
function projectCrumbs(p: Project) {
  const program = p.program ? getProgram(p.program) : undefined;
  return [
    { name: "Home", path: "/" },
    { name: "Programs", path: ROUTES.programs },
    ...(program
      ? [{ name: program.title.split(":")[0] ?? program.title, path: ROUTES.program(program.slug) }]
      : []),
    { name: p.name, path: ROUTES.project(p.slug) },
  ];
}

// Plain MetaFunction (not the generated Route type): this route is left out of builds without
// projects, so its generated types may not exist.
export const meta: MetaFunction = ({ params }) => {
  const slug = params.slug ?? "";
  const p = getProject(slug);
  if (!p)
    return seo({
      title: "Page not found",
      description: "This project could not be found.",
      path: ROUTES.project(slug),
      noindex: true,
    });
  return seo({
    title: p.seo.title,
    description: p.seo.description,
    path: ROUTES.project(p.slug),
    jsonLd: [breadcrumbLd(projectCrumbs(p)), ...(p.faqs.length > 0 ? [faqLd(p.faqs)] : [])],
  });
};

export default function ProjectDetailPage() {
  const { slug = "" } = useParams();
  const p = getProject(slug);
  // One clipping reader for the whole page.
  const [clipping, setClipping] = useState<number | null>(null);
  if (!p) return <NotFoundView />;

  const openClipping = (clippingSlug: string) => {
    const i = pressClippings.findIndex((c) => c.slug === clippingSlug);
    if (i >= 0) setClipping(i);
  };

  return (
    <>
      <ProjectHero project={p} crumbs={projectCrumbs(p)} />
      <ProjectFacts project={p} />
      <ProjectIdea project={p} />
      <ProjectStatus project={p} onOpenClipping={openClipping} />

      {p.faqs.length > 0 && (
        <section className="section" aria-labelledby="faq-heading">
          <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr]">
            <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions people ask" />
            <Accordion type="single" collapsible>
              {p.faqs.map((f) => (
                <AccordionItem key={f.question} value={f.question}>
                  <AccordionTrigger>{f.question}</AccordionTrigger>
                  <AccordionContent>{f.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      <ProjectHelp project={p} />
      <ClippingReader items={pressClippings} index={clipping} onIndexChange={setClipping} />
    </>
  );
}
