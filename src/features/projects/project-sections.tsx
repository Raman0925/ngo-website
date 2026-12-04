import {
  ArrowRight,
  Bird,
  Check,
  Droplets,
  Handshake,
  Heart,
  IndianRupee,
  Leaf,
  MapPin,
  MessageCircle,
  Navigation,
  Newspaper,
  Sprout,
  Sun,
  TreeDeciduous,
  Trees,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import { Link } from "react-router";
import { Breadcrumbs, type Crumb } from "~/components/layout/page-header";
import { LocalImg } from "~/components/shared/local-img";
import { ExternalLink, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { pressClippings } from "~/content/press";
import { site } from "~/content/site";
import { cn } from "~/lib/cn";
import { projectVolunteerUrl } from "~/lib/contact-links";
import {
  formatCrore,
  formatDate,
  formatNumber,
  formatPartialDate,
  formatRange,
} from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import type { MilestoneStatus, Project } from "~/types";

/** Opens the page's single clipping reader at the given clipping slug. */
export type OpenClipping = (slug: string) => void;

const STATUS_TEXT: Record<MilestoneStatus, string> = {
  done: "Done",
  current: "In progress",
  upcoming: "Coming up",
};

const acres = (n: number) => `${formatNumber(n)} ${n === 1 ? "acre" : "acres"}`;

/**
 * Opens WhatsApp in a new tab; says so to screen readers. Forwards props so it works inside
 * `<Button asChild>` (which passes its classes down via Slot).
 */
function WhatsAppLink({
  project,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { project: Project }) {
  return (
    <a
      {...props}
      href={projectVolunteerUrl(project.name)}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}

/* --------------------------------- Hero --------------------------------- */

export function ProjectHero({ project: p, crumbs }: { project: Project; crumbs: Crumb[] }) {
  const doneCount = p.milestones.filter((m) => m.status === "done").length;
  const currentSteps = p.milestones.filter((m) => m.status === "current");

  return (
    <section className="bg-brand-dark relative isolate overflow-hidden">
      {/* Soft decorative glow; purely visual. */}
      <div
        aria-hidden
        className="absolute -top-40 -right-40 -z-10 size-[36rem] rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.16),transparent_65%)]"
      />
      <div className="container-page grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16">
        <div>
          <Breadcrumbs items={crumbs} light />
          <p className="text-gold mt-8 text-sm font-bold tracking-[0.14em] uppercase">
            Biodiversity project
          </p>
          <h1 className="mt-3 text-(length:--text-h1) font-semibold text-white">{p.name}</h1>
          <p className="mt-5 max-w-xl text-(length:--text-lead) text-white/90">{p.intro}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-semibold text-white">
              <span aria-hidden className="bg-gold size-2 rounded-full" />
              {p.status}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-4" /> {p.location.label}
            </span>
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg">
              <Link to={ROUTES.donateFor(p.slug)}>
                <Heart aria-hidden className="fill-current" /> Donate to this project
              </Link>
            </Button>
            <Button asChild size="lg" variant="outlineLight">
              <WhatsAppLink project={p}>
                <MessageCircle aria-hidden /> Volunteer at the site
              </WhatsAppLink>
            </Button>
          </div>
        </div>

        {/* Status card: what's done, what's happening now. */}
        <div className="shadow-lift rounded-3xl bg-white p-6 sm:p-8">
          <p className="text-ink-soft text-sm font-semibold">Trees planted so far</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-brand text-5xl font-semibold">
              {formatNumber(p.planted.count)}
              {p.planted.atLeast && "+"}
            </span>
            <span className="text-ink-soft">of about {formatNumber(p.trees)}</span>
          </p>
          <p className="text-ink-soft mt-1 text-sm">
            Updated{" "}
            <time dateTime={p.planted.asOf} className="whitespace-nowrap">
              {formatDate(p.planted.asOf)}
            </time>
          </p>

          {p.milestones.length > 0 && (
            <div className="border-line mt-6 border-t pt-5">
              <p className="text-ink-soft text-sm font-semibold">
                {doneCount} of {p.milestones.length} milestones done
              </p>
              <ol
                className="mt-3 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${p.milestones.length}, minmax(0, 1fr))` }}
              >
                {p.milestones.map((m) => (
                  <li
                    key={m.label}
                    className={cn(
                      "h-2 rounded-full",
                      m.status === "done" && "bg-brand",
                      m.status === "current" && "bg-accent",
                      m.status === "upcoming" && "bg-muted",
                    )}
                  >
                    <span className="sr-only">
                      {m.label}: {STATUS_TEXT[m.status]}
                    </span>
                  </li>
                ))}
              </ol>
              {currentSteps.length > 0 && (
                <div className="mt-4">
                  <p className="text-ink-soft text-sm">Now</p>
                  <ul className="mt-1 space-y-2">
                    {currentSteps.map((m) => (
                      <li key={m.label}>
                        <span className="block font-semibold">{m.label}</span>
                        <span className="text-ink-soft block text-sm">{m.when}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <a
                href="#status"
                className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
              >
                See all milestones <ArrowRight aria-hidden className="size-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Key facts ------------------------------ */

export function ProjectFacts({ project: p }: { project: Project }) {
  const facts: { Icon: LucideIcon; value: string; label: string }[] = [
    { Icon: MapPin, value: acres(p.areaAcres), label: "Site area" },
    { Icon: Trees, value: `~${formatNumber(p.trees)}`, label: "Trees to be planted" },
    { Icon: IndianRupee, value: formatCrore(p.budget), label: "Total budget" },
    {
      Icon: Wind,
      value: formatRange(p.co2TonnesPerYear),
      label: "Est. tonnes of CO₂ absorbed a year, once grown",
    },
  ];
  return (
    <section aria-label="Project at a glance" className="border-line border-b bg-white">
      <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
        {facts.map(({ Icon, value, label }) => (
          // dt before dd for valid markup; flex-col-reverse shows the number first.
          <div key={label} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-ink-soft text-sm">{label}</dt>
            <dd className="font-display text-brand flex items-center gap-2 text-2xl font-semibold whitespace-nowrap lg:text-3xl">
              <Icon aria-hidden className="text-accent size-6 shrink-0" />
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------------------- The idea + what we're planting ---------------------- */

const BENEFIT_ICONS: Record<Project["benefits"][number]["icon"], LucideIcon> = {
  air: Wind,
  shade: Sun,
  wildlife: Bird,
  soil: Droplets,
};

const GROUP_ICONS: Record<Project["plantGroups"][number]["icon"], LucideIcon> = {
  tall: TreeDeciduous,
  fruit: Leaf,
  other: Sprout,
};

export function ProjectIdea({ project: p }: { project: Project }) {
  return (
    <section className="section" aria-labelledby="idea-heading">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              id="idea-heading"
              eyebrow="The idea"
              title="A dense forest, not a row of trees"
            />
            <div className="mt-5 space-y-4 text-base sm:text-lg">
              {p.idea.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-accent font-sans text-sm font-bold tracking-[0.14em] uppercase">
              Why it matters
            </h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
              {p.benefits.map((b) => {
                const Icon = BENEFIT_ICONS[b.icon];
                return (
                  <li
                    key={b.title}
                    className="border-line shadow-soft flex gap-4 rounded-3xl border bg-white p-4 sm:block sm:p-5"
                  >
                    <Icon aria-hidden className="text-brand size-6 shrink-0 sm:size-7" />
                    <div>
                      <h4 className="text-lg font-semibold sm:mt-3">{b.title}</h4>
                      <p className="text-ink-soft mt-1 text-sm">{b.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* What we're planting */}
        <div className="border-line mt-14 border-t pt-10">
          <h3 className="text-(length:--text-h3) font-semibold">
            Many kinds of trees, planted in layers
          </h3>
          <ul className="mt-6 grid gap-8 md:grid-cols-3">
            {p.plantGroups.map((g) => {
              const Icon = GROUP_ICONS[g.icon];
              return (
                <li key={g.name}>
                  <Icon aria-hidden className="text-brand size-7" />
                  <h4 className="mt-3 text-lg font-semibold">{g.name}</h4>
                  {g.examples.length > 0 && (
                    <ul
                      className="mt-2 flex flex-wrap gap-2"
                      aria-label={`Examples of ${g.name.toLowerCase()}`}
                    >
                      {g.examples.map((e) => (
                        <li
                          key={e}
                          className="bg-brand-soft text-brand-dark rounded-full px-3 py-1 text-sm font-semibold"
                        >
                          {e}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-ink-soft mt-2">{g.text}</p>
                </li>
              );
            })}
          </ul>
          <p className="text-ink-soft mt-6 text-sm">
            The full species list is still being finalised.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------- Status: milestones + updates ------------------------- */

export function ProjectStatus({
  project: p,
  onOpenClipping,
}: {
  project: Project;
  onOpenClipping: OpenClipping;
}) {
  const [latest, ...older] = p.updates;
  const latestClipping = latest?.clipping
    ? pressClippings.find((c) => c.slug === latest.clipping)
    : undefined;

  return (
    <section className="section scroll-mt-24 bg-white" aria-labelledby="status-heading" id="status">
      <div className="container-page">
        <SectionHeading
          id="status-heading"
          eyebrow="Status"
          title="Where the project stands"
          intro="We'll post updates here as the project moves forward."
        />
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          {p.milestones.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold">Milestones</h3>
              <ol className="mt-6">
                {p.milestones.map((m, i) => {
                  const last = i === p.milestones.length - 1;
                  return (
                    <li key={m.label} className="relative flex gap-4 pb-8 last:pb-0">
                      {!last && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute top-9 bottom-0 left-[1.0625rem] w-0.5",
                            m.status === "done" ? "bg-brand" : "bg-line",
                          )}
                        />
                      )}
                      <span
                        aria-hidden
                        className={cn(
                          "relative flex size-9 shrink-0 items-center justify-center rounded-full border-2",
                          m.status === "done" && "border-brand bg-brand text-white",
                          m.status === "current" && "border-accent bg-accent-soft",
                          m.status === "upcoming" && "border-line border-dashed bg-white",
                        )}
                      >
                        {m.status === "done" && <Check className="size-5" />}
                        {m.status === "current" && (
                          <span className="bg-accent size-2.5 rounded-full" />
                        )}
                      </span>
                      <div className="pt-1">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-semibold">{m.label}</span>
                          {m.status === "done" ? (
                            <span className="sr-only">({STATUS_TEXT.done})</span>
                          ) : (
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                m.status === "current" && "bg-accent-soft text-accent-dark",
                                m.status === "upcoming" && "bg-muted text-ink-soft",
                              )}
                            >
                              {STATUS_TEXT[m.status]}
                            </span>
                          )}
                        </p>
                        <p className="text-ink-soft mt-0.5 text-sm font-semibold">{m.when}</p>
                        <p className="text-ink-soft mt-1">{m.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <div>
            <h3 className="text-xl font-semibold">Latest update</h3>
            {latest ? (
              <article className="border-line bg-bg mt-6 rounded-3xl border p-5 sm:p-6">
                <time dateTime={latest.date} className="text-accent text-sm font-semibold">
                  {formatPartialDate(latest.date)}
                </time>
                <h4 className="mt-1 text-xl font-semibold">{latest.title}</h4>
                <p className="text-ink-soft mt-2">{latest.body}</p>
                {latestClipping && (
                  // One real button; its ::after covers the whole card so the image is clickable too.
                  <div className="group border-line relative mt-5 overflow-hidden rounded-2xl border bg-white">
                    <LocalImg
                      image={latestClipping.image}
                      alt=""
                      sizes="(min-width: 1024px) 40vw, 92vw"
                      className="aspect-[16/9] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                    />
                    <p className="border-line flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm">
                      <span className="text-ink-soft">
                        <span className="text-ink font-semibold">{latestClipping.outlet}</span> ·{" "}
                        <time dateTime={latestClipping.date}>
                          {formatDate(latestClipping.date)}
                        </time>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenClipping(latestClipping.slug)}
                        className="text-brand inline-flex items-center gap-1.5 font-semibold underline-offset-4 after:absolute after:inset-0 after:content-[''] hover:underline"
                      >
                        <Newspaper aria-hidden className="size-4" /> Read the newspaper report
                      </button>
                    </p>
                  </div>
                )}
              </article>
            ) : (
              <p className="text-ink-soft mt-6">The first update is coming soon.</p>
            )}

            {older.length > 0 && (
              <>
                <h4 className="text-ink-soft mt-8 text-sm font-semibold">Earlier updates</h4>
                <ol className="divide-line mt-2 divide-y">
                  {older.map((u) => (
                    <li key={`${u.date}-${u.title}`} className="py-3">
                      <time dateTime={u.date} className="text-ink-soft text-sm">
                        {formatPartialDate(u.date)}
                      </time>
                      <p className="font-semibold">{u.title}</p>
                    </li>
                  ))}
                </ol>
              </>
            )}

            <p className="text-ink-soft mt-6 text-sm">
              For photos between updates, follow{" "}
              <ExternalLink
                href={site.social.instagram}
                className="text-brand font-semibold underline"
              >
                @sahas_welfare_society
              </ExternalLink>{" "}
              on Instagram.
            </p>
          </div>
        </div>

        {/* Inline call to action at the moment of highest intent. */}
        <div className="bg-brand-soft/60 mt-14 flex flex-col items-start gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="font-display text-brand-dark text-xl font-semibold sm:text-2xl">
            Help us plant and care for the next saplings.
          </p>
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to={ROUTES.donateFor(p.slug)}>
              <Heart aria-hidden className="fill-current" /> Donate to this project
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ How to help ------------------------------ */

export function ProjectHelp({ project: p }: { project: Project }) {
  return (
    <section className="section bg-white" aria-labelledby="help-heading">
      <div className="container-page">
        <SectionHeading id="help-heading" eyebrow="Get involved" title="Help the forest grow" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          <li className="border-line shadow-soft flex flex-col rounded-3xl border bg-white p-5 sm:p-7">
            <Heart aria-hidden className="text-accent size-8" />
            <h3 className="mt-3 text-xl font-semibold">Give</h3>
            <p className="text-ink-soft mt-2 flex-1">
              Our members are pooling their own resources to fund the {formatCrore(p.budget)}{" "}
              project. Your gift helps buy saplings and pay for the watering and care that keep
              young trees alive.
            </p>
            <Button asChild className="mt-6 self-start">
              <Link to={ROUTES.donateFor(p.slug)}>
                <Heart aria-hidden className="fill-current" /> Donate to this project
              </Link>
            </Button>
          </li>

          <li className="border-line shadow-soft flex flex-col rounded-3xl border bg-white p-5 sm:p-7">
            <Sprout aria-hidden className="text-accent size-8" />
            <h3 className="mt-3 text-xl font-semibold">Plant with us</h3>
            <p className="text-ink-soft mt-2">
              Want to help plant or water trees at the site? Message us on WhatsApp and we'll tell
              you when you can join.
            </p>
            <div className="mt-4 flex flex-1 flex-col items-start gap-3">
              <address className="text-ink-soft flex gap-2 text-sm not-italic">
                <MapPin aria-hidden className="text-brand mt-0.5 size-4 shrink-0" />
                <span>{p.location.address}</span>
              </address>
              <ExternalLink
                href={p.location.mapsUrl}
                className="text-brand inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <Navigation aria-hidden className="size-4" /> Find IIM Rohtak on Google Maps
              </ExternalLink>
            </div>
            <Button asChild variant="whatsapp" className="mt-6 self-start">
              <WhatsAppLink project={p}>
                <MessageCircle aria-hidden /> Volunteer at the site
              </WhatsAppLink>
            </Button>
          </li>

          <li className="border-line shadow-soft flex flex-col rounded-3xl border bg-white p-5 sm:p-7">
            <Handshake aria-hidden className="text-accent size-8" />
            <h3 className="mt-3 text-xl font-semibold">Partner with us</h3>
            <p className="text-ink-soft mt-2 flex-1">
              Companies and institutions that want to support the project through CSR can get in
              touch to discuss it.
            </p>
            <Button asChild variant="secondary" className="mt-6 self-start">
              <Link to={ROUTES.partner}>Talk to us about CSR</Link>
            </Button>
          </li>
        </ul>
      </div>
    </section>
  );
}
