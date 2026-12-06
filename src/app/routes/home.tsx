import {
  ArrowRight,
  Hand,
  Handshake,
  Heart,
  MessageCircle,
  Newspaper,
  PlayCircle,
} from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { CtaBand, StatStrip } from "~/components/sections/blocks";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { HomeAnnouncements } from "~/features/announcements/home-announcements";
import { FlagshipProject } from "~/features/home/flagship-project";
import { DrivesTimeline, FieldMosaic, WorkMosaic } from "~/features/home/home-sections";
import { UpdatesSignup } from "~/features/forms/updates-signup";
import { VideoWall } from "~/features/videos/video-wall";
import { headlineStats } from "~/content/misc";
import { pressClippings, pressOutlets } from "~/content/press";
import { flagshipProject } from "~/content/projects";
import { site } from "~/content/site";
import { featuredVideos } from "~/content/videos";
import { ROUTES } from "~/lib/routes";
import { organizationLd, seo, websiteLd } from "~/lib/seo";

export const meta: Route.MetaFunction = () =>
  seo({
    title: site.name,
    description:
      "Sahas Welfare Society is a volunteer-led NGO running plantation and clean-up drives, free health camps, road-safety campaigns and animal care. Volunteer or donate today.",
    path: "/",
    image: "fieldTeam",
    jsonLd: [organizationLd(), websiteLd()],
  });

const WAYS_TO_HELP = [
  {
    Icon: Hand,
    title: "Join a drive",
    text: "Plant, clean, water and spread the word with us at our next drive. Bring a friend.",
    href: ROUTES.volunteer,
    cta: "Volunteer with us",
    image: "fieldPlantingRow",
  },
  {
    Icon: Heart,
    title: "Fund the next drive",
    text: "Your gift helps pay for saplings, medicines for health camps, clean-up kits and material to fill potholes.",
    href: ROUTES.donate,
    cta: "Donate",
    image: "healthCampDoctors",
  },
  {
    Icon: Handshake,
    title: "Partner with us",
    text: "Companies in IMT, schools and resident groups can co-host a plantation, health camp or road-safety session.",
    href: ROUTES.partner,
    cta: "Partner with Sahas",
    image: "kargilPlantation",
  },
] as const;

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-brand-dark relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Img id="fieldTeam" ratio="16/9" priority sizes="100vw" className="object-[center_35%]" />
          <div className="from-brand-dark/95 via-brand-dark/75 to-brand-dark/20 absolute inset-0 bg-gradient-to-r" />
        </div>
        <div className="container-page py-24 sm:py-32 lg:py-40">
          <p className="text-gold text-sm font-bold tracking-[0.14em] uppercase">
            NGO · Since {site.founded}
          </p>
          <h1 className="mt-4 max-w-3xl text-(length:--text-display) font-semibold text-white">
            Spreading happiness and smiles in our community.
          </h1>
          <p className="mt-6 max-w-xl text-(length:--text-lead) text-white/90">
            Young volunteers planting trees, running free health camps, making roads safer and
            keeping our city clean — one drive at a time.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to={ROUTES.donate}>
                <Heart aria-hidden className="fill-current" /> Donate now
              </Link>
            </Button>
            <Button asChild size="lg" variant="outlineLight">
              <Link to={ROUTES.volunteer}>Become a volunteer</Link>
            </Button>
          </div>
          <p className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/80">
            <span className="inline-flex items-center gap-2 font-semibold text-white">
              <Newspaper aria-hidden className="text-gold size-4" /> As covered in
            </span>
            {pressOutlets.map((o) => (
              <span key={o} className="font-display text-base font-semibold text-white/90">
                {o}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Staff announcements (loaded in the browser; hidden when there are none) */}
      <HomeAnnouncements />

      <StatStrip stats={headlineStats} />

      {flagshipProject && <FlagshipProject project={flagshipProject} />}

      {/* Our work */}
      <section className="section" aria-labelledby="work-heading">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
                Our work
              </p>
              <h2 id="work-heading" className="text-(length:--text-h2) font-semibold">
                Five ways we show up for our community
              </h2>
              <p className="text-ink-soft mt-4 text-(length:--text-lead)">
                Volunteers on the ground, drive after drive. Here is where our time goes.
              </p>
            </div>
            <Button asChild variant="secondary">
              <Link to={ROUTES.programs}>
                All our work <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="mt-12">
            <WorkMosaic />
          </div>
        </div>
      </section>

      {/* Recent drives, told through press clippings */}
      <section className="section bg-white" aria-labelledby="drives-heading">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
              Recent drives · In the news
            </p>
            <h2 id="drives-heading" className="text-(length:--text-h2) font-semibold">
              What we've been up to
            </h2>
            <p className="text-ink-soft mt-4 text-(length:--text-lead)">
              Local newspapers have reported our drives {pressClippings.length} times so far. Tap a
              clipping to read it.
            </p>
            <Button asChild variant="secondary" className="mt-8">
              <Link to={`${ROUTES.media}#in-the-news`}>
                <Newspaper aria-hidden /> All {pressClippings.length} clippings
              </Link>
            </Button>
          </div>
          {/* The flagship project's report is already shown in its own section above. */}
          <DrivesTimeline limit={5} exclude={flagshipProject?.clipping} />
        </div>
      </section>

      {/* Watch our work — real Instagram reels */}
      {featuredVideos.length > 0 && (
        <section className="section" aria-labelledby="watch-heading">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
                  Watch our work
                </p>
                <h2 id="watch-heading" className="text-(length:--text-h2) font-semibold">
                  See Sahas in action
                </h2>
                <p className="text-ink-soft mt-4 text-(length:--text-lead)">
                  Health camps, plantation drives, road-safety campaigns and clean-ups — filmed on
                  the ground by our volunteers.
                </p>
              </div>
              <Button asChild variant="secondary">
                <Link to={`${ROUTES.gallery}#videos`}>
                  <PlayCircle aria-hidden /> All videos
                </Link>
              </Button>
            </div>
            <VideoWall videos={featuredVideos} filterable={false} pageSize={4} className="mt-12" />
          </div>
        </section>
      )}

      {/* From the field — photo mosaic */}
      <section className="section bg-white" aria-labelledby="field-heading">
        <div className="container-page">
          <SectionHeading
            eyebrow="From the field"
            title="Real people, real drives"
            intro="Every photo here was taken by our volunteers at a Sahas drive."
          />
          <div className="mt-12">
            <FieldMosaic />
          </div>
        </div>
      </section>

      {/* Ways to help */}
      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Get involved"
            title="Be part of the next drive"
            align="center"
            className="mx-auto"
          />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {WAYS_TO_HELP.map(({ Icon, title, text, href, cta, image }, i) => (
              <li key={title}>
                <Reveal
                  delay={i * 0.05}
                  className="group border-line shadow-soft hover:shadow-lift relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-shadow"
                >
                  <div className="aspect-[3/2] overflow-hidden">
                    <Img
                      id={image}
                      ratio="3/2"
                      sizes="(min-width: 768px) 33vw, 100vw"
                      alt=""
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <Icon aria-hidden className="text-accent size-7" />
                    <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                    <p className="text-ink-soft mt-2 flex-1">{text}</p>
                    <Link
                      to={href}
                      className="text-brand mt-5 inline-flex items-center gap-1.5 font-semibold after:absolute after:inset-0 after:content-['']"
                    >
                      {cta}
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Updates signup */}
      <section className="pb-20">
        <div className="container-page">
          <div className="bg-accent-soft grid items-center gap-8 rounded-3xl p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-3 text-(length:--text-h3) font-semibold">
                <MessageCircle aria-hidden className="size-7 text-[#128C4A]" />
                Get updates from the field on WhatsApp
              </h2>
              <p className="text-ink-soft mt-3">
                One short update a month about our latest drives. Reply STOP anytime to unsubscribe.
              </p>
            </div>
            <UpdatesSignup />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
