import { CalendarClock, Heart, Users } from "lucide-react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/campaign-detail";
import { NotFoundView } from "~/components/layout/not-found-view";
import { PageHeader } from "~/components/layout/page-header";
import { Img } from "~/components/shared/img";
import { ShareButtons } from "~/components/shared/share-buttons";
import { Button } from "~/components/ui/button";
import { ProgressBar } from "~/components/ui/primitives";
import { getCampaign } from "~/content/campaigns";
import { getProgram } from "~/content/programs";
import { formatDate, formatINR, formatNumber, percent } from "~/lib/format";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export const meta: Route.MetaFunction = ({ params }) => {
  const c = getCampaign(params.slug);
  if (!c)
    return seo({
      title: "Page not found",
      description: "This campaign could not be found.",
      path: `/campaigns/${params.slug}`,
      noindex: true,
    });
  const path = ROUTES.campaign(c.slug);
  return seo({
    title: `${c.title} – Donate Now`,
    description: c.summary,
    path,
    image: c.image,
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Campaigns", path: ROUTES.campaigns },
        { name: c.title, path },
      ]),
    ],
  });
};

export default function CampaignDetailPage() {
  const { slug = "" } = useParams();
  const c = getCampaign(slug);
  if (!c) return <NotFoundView />;
  const program = c.program ? getProgram(c.program) : undefined;
  const path = ROUTES.campaign(c.slug);
  const pct = percent(c.raised, c.goal);
  const donateHref = `${ROUTES.donate}?campaign=${c.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Campaigns", path: ROUTES.campaigns },
    { name: c.title, path },
  ];

  return (
    <>
      <PageHeader title={c.title} eyebrow="Campaign" intro={c.summary} crumbs={crumbs} />
      <section className="section">
        <div className="container-page grid items-start gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="shadow-lift overflow-hidden rounded-3xl">
              <Img id={c.image} ratio="3/2" priority sizes="(min-width: 1024px) 60vw, 100vw" />
            </div>
            <div className="prose-page mt-10">
              <h2>About this campaign</h2>
              {c.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {program && (
                <p>
                  This campaign is part of our{" "}
                  <Link to={ROUTES.program(program.slug)}>{program.title}</Link> program.
                </p>
              )}
            </div>
            <div className="border-line mt-8 border-t pt-6">
              <ShareButtons path={path} title={c.title} />
            </div>
          </div>

          <aside
            className="border-line shadow-soft rounded-3xl border bg-white p-6 sm:p-8 lg:sticky lg:top-24"
            aria-label="Campaign progress"
          >
            <p className="font-display text-brand text-4xl font-semibold">{formatINR(c.raised)}</p>
            <p className="text-ink-soft mt-1">raised of {formatINR(c.goal)} goal</p>
            <div className="mt-5">
              <ProgressBar value={c.raised} max={c.goal} label={`${c.title} funding progress`} />
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div>
                <dt className="text-ink-soft text-xs">Funded</dt>
                <dd className="font-display text-accent text-xl font-semibold">{pct}%</dd>
              </div>
              <div>
                <dt className="text-ink-soft flex items-center justify-center gap-1 text-xs">
                  <Users aria-hidden className="size-3" /> Donors
                </dt>
                <dd className="font-display text-xl font-semibold">{formatNumber(c.donors)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft flex items-center justify-center gap-1 text-xs">
                  <CalendarClock aria-hidden className="size-3" /> Ends
                </dt>
                <dd className="text-sm font-semibold">
                  <time dateTime={c.deadline}>{formatDate(c.deadline)}</time>
                </dd>
              </div>
            </dl>
            <Button asChild size="lg" className="mt-8 w-full">
              <Link to={donateHref}>
                <Heart aria-hidden className="fill-current" /> Donate to this campaign
              </Link>
            </Button>
            <p className="text-ink-soft mt-4 text-center text-xs">
              Pay by UPI or bank transfer · Receipt for every donation
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
