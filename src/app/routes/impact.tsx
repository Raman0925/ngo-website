import type { Route } from "./+types/impact";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand, StatCounter } from "~/components/sections/blocks";
import { SectionHeading } from "~/components/shared/misc";
import { HaryanaMap } from "~/features/programs/haryana-map";
import { headlineStats, sdgs } from "~/content/misc";
import { programs } from "~/content/programs";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Impact", path: "/impact" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Our Impact – Numbers, SDGs & Where We Work",
    description:
      "Real numbers from our 2026 work: community drives, free health check-ups and saplings planted. See Sahas Welfare Society's SDG alignment and where we work.",
    path: "/impact",
    image: "childrenCrowd",
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function ImpactPage() {
  const sdgList = Array.from(new Set(programs.flatMap((p) => p.sdgs))).sort((a, b) => a - b);
  return (
    <>
      <PageHeader
        title="Measuring what matters"
        eyebrow="Our impact"
        intro="Every number here comes from drives our volunteers have actually run."
        crumbs={crumbs}
        image="childrenCrowd"
      />

      <section className="section">
        <div className="container-page grid grid-cols-2 gap-8 text-center md:grid-cols-4">
          {headlineStats.map((s) => (
            <StatCounter key={s.label} stat={s} />
          ))}
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Where we work"
              title="Rooted in Haryana"
              intro="Our volunteers work in and around our headquarters, including the nearby villages of Morkheri and Kharak Jatan."
            />
          </div>
          <HaryanaMap />
        </div>
      </section>

      <section className="section bg-brand-soft/60">
        <div className="container-page">
          <SectionHeading
            eyebrow="Global goals"
            title="Aligned with the UN Sustainable Development Goals"
            align="center"
          />
          <ul className="mt-10 flex flex-wrap justify-center gap-3">
            {sdgList.map((n) => (
              <li
                key={n}
                className="shadow-soft flex items-center gap-3 rounded-full bg-white py-2 pr-5 pl-2"
              >
                <span className="bg-brand font-display flex size-10 items-center justify-center rounded-full font-semibold text-white">
                  {n}
                </span>
                <span className="font-semibold">
                  SDG {n}: {sdgs[n] ?? ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Help us do more for our community" />
    </>
  );
}
