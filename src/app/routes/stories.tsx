import type { Route } from "./+types/stories";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { StoryCard } from "~/components/sections/cards";
import { stories } from "~/content/stories";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Stories", path: "/stories" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Stories of Change – Real Lives from Our Programs",
    description:
      "Read real stories of girls who stayed in school, women who started businesses and villages that revived their ponds with Sahas Welfare Society.",
    path: "/stories",
    image: "boyPeeking",
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function StoriesPage() {
  return (
    <>
      <PageHeader
        title="Stories of change"
        eyebrow="Real lives"
        intro="Behind every number is a person. These are some of their stories."
        crumbs={crumbs}
        image="boyPeeking"
      />
      <section className="section">
        <div className="container-page">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <li key={s.slug}>
                <StoryCard story={s} />
              </li>
            ))}
          </ul>
          <p className="text-ink-soft mt-10 text-sm">
            Names of children have been changed to protect their privacy. All stories are shared
            with the informed, written consent of the people featured (and of a parent or guardian
            for minors), in line with our safeguarding policy.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
