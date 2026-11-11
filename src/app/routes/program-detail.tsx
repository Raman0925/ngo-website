import { CheckCircle2, Heart, MapPin } from "lucide-react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/program-detail";
import { NotFoundView } from "~/components/layout/not-found-view";
import { PageHeader } from "~/components/layout/page-header";
import { StatCounter } from "~/components/sections/blocks";
import { StoryCard } from "~/components/sections/cards";
import { Img } from "~/components/shared/img";
import { SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { sdgs } from "~/content/misc";
import { getProgram } from "~/content/programs";
import { stories } from "~/content/stories";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export const meta: Route.MetaFunction = ({ params }) => {
  const p = getProgram(params.slug);
  if (!p) return seo({ title: "Page not found", description: "This program could not be found.", path: `/programs/${params.slug}`, noindex: true });
  const path = ROUTES.program(p.slug);
  return seo({
    title: `${p.title} – ${p.cause} NGO Program in Haryana`,
    description: p.summary,
    path,
    image: p.image,
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Programs", path: ROUTES.programs },
        { name: p.title, path },
      ]),
    ],
  });
};

export default function ProgramDetailPage() {
  const { slug = "" } = useParams();
  const p = getProgram(slug);
  if (!p) return <NotFoundView />;
  const related = stories.filter((s) => s.program === p.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Programs", path: ROUTES.programs },
    { name: p.title, path: ROUTES.program(p.slug) },
  ];

  return (
    <>
      <PageHeader title={p.title} eyebrow={p.cause} intro={p.summary} crumbs={crumbs} image={p.image}>
        <Button asChild size="lg">
          <Link to={`${ROUTES.donate}?program=${p.slug}`}>
            <Heart aria-hidden className="fill-current" /> Support this program
          </Link>
        </Button>
      </PageHeader>

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeading eyebrow="The problem" title="Why this matters" />
            <p className="mt-5 text-lg">{p.problem}</p>
            <h2 className="mt-12 text-(length:--text-h3) font-semibold">Our approach</h2>
            <ul className="mt-5 space-y-4">
              {p.approach.map((a) => (
                <li key={a} className="flex gap-3">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-6 shrink-0 text-brand" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="space-y-6">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
              <h2 className="text-xl font-semibold">Where we work</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.locations.map((l) => (
                  <li key={l} className="flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark">
                    <MapPin aria-hidden className="size-3.5" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
              <h2 className="text-xl font-semibold">UN SDGs we contribute to</h2>
              <ul className="mt-4 space-y-2">
                {p.sdgs.map((n) => (
                  <li key={n} className="flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">{n}</span>
                    {sdgs[n] ?? `Goal ${n}`}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="section bg-brand" aria-labelledby="outcomes-heading">
        <div className="container-page">
          <h2 id="outcomes-heading" className="text-center text-(length:--text-h2) font-semibold text-white">
            Outcomes so far
          </h2>
          <div className="mt-10 grid gap-8 text-center sm:grid-cols-3">
            {p.outcomes.map((o) => (
              <StatCounter key={o.label} stat={o} light />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="Gallery" title="From the field" />
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {p.gallery.map((g) => (
              <li key={g} className="overflow-hidden rounded-2xl">
                <Img id={g} ratio="1/1" sizes="(min-width: 1024px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-white">
          <div className="container-page">
            <SectionHeading eyebrow="Stories" title="Lives changed by this program" />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <StoryCard key={s.slug} story={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-page">
          <div className="rounded-3xl bg-accent-soft p-8 text-center sm:p-12">
            <h2 className="text-(length:--text-h2) font-semibold">Back {p.title.split(":")[0]} today</h2>
            <p className="mx-auto mt-3 max-w-xl text-ink-soft">
              Your donation is eligible for 50% tax deduction under Section 80G (old tax regime).
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link to={`${ROUTES.donate}?program=${p.slug}`}>
                <Heart aria-hidden className="fill-current" /> Donate to this program
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
