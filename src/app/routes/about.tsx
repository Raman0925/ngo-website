import { Award, Compass, Eye, HeartHandshake, Scale, ShieldCheck, Sprout, Target, Users } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/about";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand, Timeline } from "~/components/sections/blocks";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { site } from "~/content/site";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About us", path: "/about" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "About Us – Our Story, Mission & Vision",
    description:
      "Since 2012, Sahas Welfare Society has grown from one evening class in Hisar into a registered NGO reaching 75,000+ people across Haryana. Read our story, mission, vision and values.",
    path: "/about",
    image: "handsCircle",
    jsonLd: [breadcrumbLd(crumbs)],
  });

const timeline = [
  { year: "2012", title: "One courtyard, fifteen children", text: "Rajesh Sharma begins free evening classes for 15 children in his courtyard in Hisar. Sahas is registered as a society." },
  { year: "2015", title: "The first health camp", text: "Anita Malik joins as co-founder and runs our first mobile health camp. Swasthya is born." },
  { year: "2017", title: "Women take the lead", text: "The first ten Sakhi self-help groups are formed in Fatehabad district." },
  { year: "2019", title: "Harit and 12A/80G", text: "We launch our environment program and receive 12A and 80G registration." },
  { year: "2020", title: "Pandemic relief", text: "Our volunteers deliver food and medicines to 12,000 families during COVID-19 lockdowns." },
  { year: "2023", title: "100 villages", text: "Programs reach 100 villages; Shiksha Kendras cross 10,000 children." },
  { year: "2026", title: "75,000+ lives", text: "Today we work in 180 villages and urban settlements across four states." },
];

const values = [
  { Icon: HeartHandshake, title: "Dignity first", text: "We work with communities, not for them. Every person we serve is a partner." },
  { Icon: Scale, title: "Radical transparency", text: "We publish our audited accounts, reports and policies for anyone to read." },
  { Icon: Target, title: "Outcomes over activities", text: "We measure what changes in people's lives, not just what we do." },
  { Icon: ShieldCheck, title: "Safety always", text: "Children and vulnerable adults are protected by a strict safeguarding policy." },
  { Icon: Users, title: "Local leadership", text: "Most of our field staff come from the villages they serve." },
  { Icon: Sprout, title: "Long-term commitment", text: "We stay in a village for years, not weeks, until change sustains itself." },
];

const theory = [
  { step: "Inputs", text: "Trained local facilitators, health workers, learning kits, nutrition supplies and donor funds." },
  { step: "Activities", text: "Evening classes, health camps, self-help groups, skills training and tree plantation." },
  { step: "Outcomes", text: "Children read at grade level, anaemia falls, women save and earn, groundwater recovers." },
  { step: "Impact", text: "Families break the cycle of poverty and communities lead their own development." },
];

const awards = [
  "Best Grassroots NGO, Haryana Social Impact Awards 2024 (placeholder)",
  "District Administration Hisar — Certificate of Appreciation for COVID-19 relief, 2021 (placeholder)",
  "Featured case study on community learning, State Education Conclave 2025 (placeholder)",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Fourteen years of courage, one village at a time"
        eyebrow="About Sahas"
        intro={`${site.name} is a registered non-profit based in Hisar, Haryana. "Sahas" means courage — the courage of a girl who stays in school, a mother who speaks up, a village that decides to change.`}
        crumbs={crumbs}
        image="handsCircle"
      />

      <section className="section">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <Reveal className="h-full rounded-3xl bg-brand p-8 text-white sm:p-10">
            <Compass aria-hidden className="size-10 text-gold" />
            <h2 className="mt-5 text-(length:--text-h3) font-semibold text-white">Our mission</h2>
            <p className="mt-3 text-lg text-white/90">{site.mission}</p>
          </Reveal>
          <Reveal className="h-full rounded-3xl bg-accent-soft p-8 sm:p-10" delay={0.05}>
            <Eye aria-hidden className="size-10 text-accent" />
            <h2 className="mt-5 text-(length:--text-h3) font-semibold">Our vision</h2>
            <p className="mt-3 text-lg">{site.vision}</p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Our journey" title="From a courtyard class to 180 communities" />
            <div className="mt-8 overflow-hidden rounded-3xl shadow-lift">
              <Img id="childrenGroup" ratio="4/3" sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          </div>
          <Timeline items={timeline} />
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow="What guides us" title="Our values" align="center" />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-line bg-white p-6 shadow-soft">
                <Icon aria-hidden className="size-9 text-brand" />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-brand-soft/60">
        <div className="container-page">
          <SectionHeading
            eyebrow="Theory of change"
            title="How our work creates lasting change"
            intro="Our programs are designed to reinforce each other: a healthy, well-fed child learns better; a mother who earns keeps her daughter in school."
            align="center"
          />
          <ol className="mt-12 grid gap-4 md:grid-cols-4">
            {theory.map((t, i) => (
              <li key={t.step} className="relative rounded-2xl bg-white p-6 shadow-soft">
                <span className="font-display text-4xl font-semibold text-accent/80">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-xl font-semibold">{t.step}</h3>
                <p className="mt-2 text-ink-soft">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Recognition" title="Awards & recognition" />
            <ul className="mt-8 space-y-4">
              {awards.map((a) => (
                <li key={a} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                  <Award aria-hidden className="size-6 shrink-0 text-gold" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-8 shadow-soft sm:p-10">
            <h2 className="text-(length:--text-h3) font-semibold">Meet the people behind Sahas</h2>
            <p className="mt-3 text-ink-soft">
              Our founders, leadership team, board of trustees and advisors bring decades of experience in education, public health, finance and law.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="brand">
                <Link to={ROUTES.team}>Our team</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link to={ROUTES.transparency}>Transparency & financials</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
