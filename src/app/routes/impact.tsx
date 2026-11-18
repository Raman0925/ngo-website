import { FileSearch } from "lucide-react";
import type { Route } from "./+types/impact";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand, StatCounter } from "~/components/sections/blocks";
import { SectionHeading } from "~/components/shared/misc";
import { HaryanaMap } from "~/features/programs/haryana-map";
import { evaluations, headlineStats, sdgs, yearlyImpact } from "~/content/misc";
import { programs } from "~/content/programs";
import { formatNumber } from "~/lib/format";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Impact", path: "/impact" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Our Impact – Numbers, SDGs & Independent Evaluations",
    description:
      "Real numbers from our 2026 work in Rohtak: community drives, free health check-ups and saplings planted. See Sahas Welfare Society's year-on-year impact, SDG alignment, where we work and independent evaluations.",
    path: "/impact",
    image: "childrenCrowd",
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function ImpactPage() {
  const sdgList = Array.from(new Set(programs.flatMap((p) => p.sdgs))).sort((a, b) => a - b);
  const max = Math.max(...yearlyImpact.map((y) => y.patients));
  return (
    <>
      <PageHeader
        title="Measuring what matters"
        eyebrow="Our impact"
        intro="We track outcomes — not just activities — and publish them every year."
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
              intro="Our programs run in six districts of Haryana, with emergency relief extending to Punjab and Himachal Pradesh."
            />
          </div>
          <HaryanaMap />
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="Growth" title="Year-on-year reach" />
          <div className="border-line mt-8 overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[36rem] text-left">
              <caption className="sr-only">People reached each year by program area</caption>
              <thead className="bg-muted text-sm">
                <tr>
                  <th scope="col" className="p-4">
                    Year
                  </th>
                  <th scope="col" className="p-4">
                    Children in Shiksha
                  </th>
                  <th scope="col" className="p-4">
                    Women in Sakhi
                  </th>
                  <th scope="col" className="p-4">
                    Patients seen
                  </th>
                </tr>
              </thead>
              <tbody>
                {yearlyImpact.map((y) => (
                  <tr key={y.year} className="border-line border-t">
                    <th scope="row" className="font-display p-4 text-lg">
                      {y.year}
                    </th>
                    <td className="p-4">{formatNumber(y.children)}</td>
                    <td className="p-4">{formatNumber(y.women)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="w-16">{formatNumber(y.patients)}</span>
                        <span
                          aria-hidden
                          className="bg-accent h-2.5 rounded-full"
                          style={{ width: `${(y.patients / max) * 10}rem` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="Evidence" title="Independent evaluations" />
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {evaluations.map((e) => (
              <li key={e.title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
                <FileSearch aria-hidden className="text-accent size-8" />
                <h3 className="mt-4 text-xl font-semibold">{e.title}</h3>
                <p className="text-ink-soft mt-1 text-sm">
                  {e.org} · {e.year}
                </p>
                <p className="mt-3">{e.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Help us do more for Rohtak" />
    </>
  );
}
