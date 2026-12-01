import { ArrowRight, Handshake, Heart, Newspaper } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { LocalImg } from "~/components/shared/local-img";
import { Reveal } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { pressClippings } from "~/content/press";
import { flagshipProject as project } from "~/content/projects";
import { ClippingReader } from "~/features/press/clipping-reader";
import { formatDate, formatNumber } from "~/lib/format";
import { ROUTES } from "~/lib/routes";

const monthYear = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** "₹1.25 crore" — budgets this size read better in crore than as ₹1,25,00,000. */
const crore = (rupees: number) => `₹${Number((rupees / 1e7).toFixed(2))} crore`;

const facts = [
  { value: crore(project.budget), label: "Project budget" },
  { value: `~${formatNumber(project.trees)}`, label: "Trees to be planted" },
  { value: monthYear.format(new Date(project.phaseOneBy)), label: "First phase due" },
  {
    value: `~${formatNumber(project.co2TonnesPerYear)}`,
    label: "Tonnes of CO₂ absorbed a year, once grown",
  },
];

/**
 * Home-page feature for the flagship project: the key facts, how to help, and the newspaper
 * report as proof. The clipping opens in the same reader as the rest of our press coverage.
 */
export function FlagshipProject() {
  const clippingIndex = pressClippings.findIndex((c) => c.slug === project.clipping);
  const clipping = pressClippings[clippingIndex];
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="section" aria-labelledby="flagship-heading">
      <div className="container-page">
        <Reveal>
          <div className="border-line shadow-soft grid overflow-hidden rounded-3xl border bg-white lg:grid-cols-[1.2fr_1fr]">
            <div className="p-5 sm:p-10 lg:p-12">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-accent text-sm font-bold tracking-[0.14em] uppercase">
                  Flagship project
                </p>
                <span className="bg-brand-soft text-brand-dark inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
                  <span aria-hidden className="bg-success size-2 rounded-full" />
                  {project.status}
                </span>
              </div>

              <h2 id="flagship-heading" className="mt-4 text-(length:--text-h2) font-semibold">
                {project.name}
              </h2>
              <p className="text-ink-soft mt-4 text-(length:--text-lead)">{project.summary}</p>

              <dl className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3">
                {facts.map((f) => (
                  /* dt before dd for valid markup; flex-col-reverse shows the number first. */
                  <div
                    key={f.label}
                    className="bg-brand-soft/60 flex flex-col-reverse justify-end gap-1 rounded-2xl p-3.5 sm:p-5"
                  >
                    <dt className="text-ink-soft text-sm">{f.label}</dt>
                    <dd className="font-display text-brand text-xl leading-tight font-semibold whitespace-nowrap sm:text-3xl">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-ink-soft mt-6">{project.outcome}</p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button asChild size="lg">
                  <Link to={`${ROUTES.donate}?campaign=${project.slug}`}>
                    <Heart aria-hidden className="fill-current" /> Support the project
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link to={ROUTES.partner}>
                    <Handshake aria-hidden /> Partner / CSR
                  </Link>
                </Button>
              </div>
            </div>

            {clipping && (
              <div className="bg-brand-dark flex flex-col justify-center gap-5 p-5 sm:p-10">
                <p className="text-gold flex items-center gap-2 text-sm font-semibold">
                  <Newspaper aria-hidden className="size-4" /> In the news
                </p>
                {/* Mouse/touch shortcut only: "Read the report" below is the accessible control. */}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onClick={() => setOpen(clippingIndex)}
                  className="group shadow-lift block overflow-hidden rounded-xl bg-white text-left"
                >
                  <LocalImg
                    image={clipping.image}
                    alt=""
                    sizes="(min-width: 1024px) 40vw, 92vw"
                    className="h-auto transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </button>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-white/85">
                  <span>
                    <span className="font-semibold text-white">{clipping.outlet}</span> ·{" "}
                    <time dateTime={clipping.date}>{formatDate(clipping.date)}</time>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(clippingIndex)}
                    className="focus-visible:ring-gold inline-flex items-center gap-1.5 rounded font-semibold text-white underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                  >
                    Read the report <ArrowRight aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
      <ClippingReader items={pressClippings} index={open} onIndexChange={setOpen} />
    </section>
  );
}
