import { useState } from "react";
import type { Route } from "./+types/programs";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { ProgramCard } from "~/components/sections/cards";
import { EmptyState } from "~/components/shared/misc";
import { programs } from "~/content/programs";
import { cn } from "~/lib/cn";
import { breadcrumbLd, seo } from "~/lib/seo";
import type { CauseArea } from "~/types";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Programs", path: "/programs" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Our Work – Plantation, Health Camps, Clean-ups, Road Safety & Animal Care",
    description:
      "What Sahas Welfare Society does in Rohtak, Haryana: plantation and sapling care, free health camps, clean-up drives, road safety and care for animals and birds.",
    path: "/programs",
    image: "fieldTeam",
    jsonLd: [breadcrumbLd(crumbs)],
  });

type Filter = "All" | CauseArea;
const filters: Filter[] = ["All", ...Array.from(new Set(programs.map((p) => p.cause)))];

export default function ProgramsPage() {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = filter === "All" ? programs : programs.filter((p) => p.cause === filter);
  return (
    <>
      <PageHeader
        title="Our programs"
        eyebrow="Our work"
        intro="Five areas where our volunteers show up every week to make Rohtak greener, cleaner, healthier and safer."
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          <div role="group" aria-label="Filter programs by cause" className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full border px-5 py-2 text-sm font-semibold transition-colors",
                  filter === f
                    ? "border-brand bg-brand text-white"
                    : "border-line text-ink hover:border-brand bg-white",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            Showing {shown.length} programs
          </p>
          {shown.length === 0 ? (
            <div className="mt-10">
              <EmptyState title="No programs in this category yet" />
            </div>
          ) : (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <li key={p.slug}>
                  <ProgramCard program={p} headingLevel="h2" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
