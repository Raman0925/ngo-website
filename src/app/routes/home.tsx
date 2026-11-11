import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { CtaBand, FeatureSplit, ImpactLadder, LogoWall, StatStrip } from "~/components/sections/blocks";
import { PostCard, ProgramCard } from "~/components/sections/cards";
import { Testimonials } from "~/components/sections/testimonials";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { UpdatesSignup } from "~/features/forms/updates-signup";
import { posts } from "~/content/blog";
import { headlineStats } from "~/content/misc";
import { programs } from "~/content/programs";
import { site } from "~/content/site";
import { stories } from "~/content/stories";
import { ROUTES } from "~/lib/routes";
import { organizationLd, seo, websiteLd } from "~/lib/seo";

export const meta: Route.MetaFunction = () =>
  seo({
    title: site.name,
    description:
      "Sahas Welfare Society is a registered NGO in Hisar, Haryana working for children's education, health & nutrition, women's empowerment and the environment. Donate with 80G tax benefit or volunteer today.",
    path: "/",
    image: "hero",
    jsonLd: [organizationLd(), websiteLd()],
  });

export default function HomePage() {
  const featured = stories[0];
  const latest = posts.slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-dark">
        <div className="absolute inset-0 -z-10">
          <Img id="hero" ratio="16/9" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/75 to-brand-dark/20" />
        </div>
        <div className="container-page py-24 sm:py-32 lg:py-40">
          <p className="text-sm font-bold tracking-[0.14em] text-gold uppercase">NGO in Hisar, Haryana · Since {site.founded}</p>
          <h1 className="mt-4 max-w-3xl text-(length:--text-display) font-semibold text-white">
            Every child deserves the courage to dream.
          </h1>
          <p className="mt-6 max-w-xl text-(length:--text-lead) text-white/90">
            We help children learn, mothers stay healthy and women earn with dignity — in 180 villages and urban settlements across North India.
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
          <div className="grid items-center gap-8 rounded-3xl bg-accent-soft p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-3 text-(length:--text-h3) font-semibold">
                <MessageCircle aria-hidden className="size-7 text-[#128C4A]" />
                Get stories of change on WhatsApp
              </h2>
              <p className="mt-3 text-ink-soft">One short update a month from the field. Reply STOP anytime to unsubscribe.</p>
            </div>
            <UpdatesSignup />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
