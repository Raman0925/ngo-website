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
    title: "Stories from Our Drives, IMT Rohtak",
    description:
      "Stories from Sahas drives in and around IMT Rohtak: free health camps, plantation drives, clean-ups and filling potholes on the IMT road.",
    path: "/stories",
    image: "fieldPlantingRow",
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function StoriesPage() {
  return (
    <>
      <PageHeader
        title="Stories from our drives"
        eyebrow="From the field"
        intro="What happened when our volunteers showed up: at the labour chowk, in the village, on the IMT road and at a village school."
        crumbs={crumbs}
        image="fieldPlantingRow"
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
            These stories are based on our volunteers' accounts and on local newspaper reports of
            our drives. We only name people or show children with written consent, in line with our
            safeguarding policy.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
