import { ArrowRight, Heart, MessageCircle, Newspaper, PlayCircle } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import {
  CtaBand,
  FeatureSplit,
  ImpactLadder,
  LogoWall,
  StatStrip,
} from "~/components/sections/blocks";
import { PostCard, ProgramCard } from "~/components/sections/cards";
import { Testimonials } from "~/components/sections/testimonials";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { UpdatesSignup } from "~/features/forms/updates-signup";
import { PressWall } from "~/features/press/press-wall";
import { VideoWall } from "~/features/videos/video-wall";
import { posts } from "~/content/blog";
import { headlineStats } from "~/content/misc";
import { pressClippings, pressOutlets } from "~/content/press";
import { programs } from "~/content/programs";
import { site } from "~/content/site";
import { stories } from "~/content/stories";
import { featuredVideos } from "~/content/videos";
import { ROUTES } from "~/lib/routes";
import { organizationLd, seo, websiteLd } from "~/lib/seo";

export const meta: Route.MetaFunction = () =>
  seo({
    title: site.name,
    description:
      "Sahas Welfare Society is a volunteer-led NGO in Rohtak, Haryana running plantation and clean-up drives, free health camps, road-safety campaigns and animal care. Volunteer or donate today.",
    path: "/",
    image: "fieldTeam",
    jsonLd: [organizationLd(), websiteLd()],
  });

export default function HomePage() {
  const featured = stories[0];
  const latest = posts.slice(0, 3);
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
            NGO in Rohtak, Haryana · Since {site.founded}
          </p>
          <h1 className="mt-4 max-w-3xl text-(length:--text-display) font-semibold text-white">
            Spreading happiness and smiles across Rohtak.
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
        </div>
      </section>

      <StatStrip stats={headlineStats} />

      {/* Programs */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Our work"
              title="Five programs, one goal: a life of dignity"
              intro="From evening classes to mobile health camps, our programs work together so families can break the cycle of poverty."
            />
            <Button asChild variant="secondary">
              <Link to={ROUTES.programs}>
                All programs <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.slice(0, 3).map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <ProgramCard program={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured story */}
      {featured && (
        <section className="section bg-white">
          <div className="container-page">
            <FeatureSplit
              eyebrow="Story of change"
              title={featured.title}
              text={featured.excerpt}
              image={featured.image}
              quote={featured.quote}
              href={ROUTES.story(featured.slug)}
              cta="Read her story"
            />
          </div>
        </section>
      )}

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

      {/* In the news — newspaper clippings */}
      <section className="section bg-white" aria-labelledby="news-heading">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
                In the news
              </p>
              <h2 id="news-heading" className="text-(length:--text-h2) font-semibold">
                Recognised by the press
              </h2>
              <ul
                className="mt-5 flex flex-wrap gap-x-6 gap-y-2"
                aria-label="Newspapers that have covered our work"
              >
                {pressOutlets.map((o) => (
                  <li key={o} className="font-display text-ink-soft text-lg font-semibold">
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <Button asChild variant="secondary">
              <Link to={`${ROUTES.media}#in-the-news`}>
                <Newspaper aria-hidden /> All {pressClippings.length} clippings
              </Link>
            </Button>
          </div>
          <PressWall clippings={pressClippings.slice(0, 3)} filterable={false} className="mt-12" />
        </div>
      </section>

      <ImpactLadder />
      <Testimonials />
      <LogoWall />

      {/* Latest news */}
      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Latest updates" title="News, guides and insights" />
            <Button asChild variant="secondary">
              <Link to={ROUTES.blog}>
                Visit the blog <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      {/* Updates signup */}
      <section className="pb-20">
        <div className="container-page">
          <div className="bg-accent-soft grid items-center gap-8 rounded-3xl p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-3 text-(length:--text-h3) font-semibold">
                <MessageCircle aria-hidden className="size-7 text-[#128C4A]" />
                Get stories of change on WhatsApp
              </h2>
              <p className="text-ink-soft mt-3">
                One short update a month from the field. Reply STOP anytime to unsubscribe.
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
