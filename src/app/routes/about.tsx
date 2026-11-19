import {
  Award,
  Compass,
  Eye,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sprout,
  Target,
  Users,
} from "lucide-react";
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
      "Sahas Welfare Society is a volunteer-led NGO in Rohtak, started in 2019. Read our story, mission and values — plantation drives, free health camps, road safety and clean-ups.",
    path: "/about",
    image: "handsCircle",
    jsonLd: [breadcrumbLd(crumbs)],
  });

/** Our founding in 2019, then real milestones from 2026, verified from our Instagram and newspaper coverage. */
const timeline = [
  {
    year: "2019",
    title: "The first step",
    text: "A group of young volunteers in Rohtak comes together as SAHAS — Spreading Around Happiness And Smiles.",
  },
  {
    year: "Jul 2026",
    title: "Planting roots",
    text: "Plantation drives at IMT Rohtak and on Kargil Vijay Diwas at Oxygen Stadium; 101 saplings planted with students at the government school in Kharak Jatan.",
  },
  {
    year: "Aug 2026",
    title: "Roads and rights",
    text: "Road-safety drive gifting a plant to every driver wearing a seatbelt, and an Independence Day awareness and plantation campaign.",
  },
  {
    year: "Sep 2026",
    title: "Health at the labour chowk",
    text: "Free health camp on Suncity Road checks about 170 daily-wage workers and gives free medicines.",
  },
  {
    year: "Oct 2026",
    title: "127 villagers, one camp",
    text: "Free health camp in Morkheri village, potholes filled on the IMT road, and regular clean-ups of parks and chowks.",
  },
  {
    year: "Today",
    title: "In the news",
    text: "Our work has been reported 11 times by Dainik Bhaskar, Punjab Kesari, Amar Ujala and Haribhoomi.",
  },
];

const values = [
  {
    Icon: HeartHandshake,
    title: "Dignity first",
    text: "We work with communities, not for them. Every person we serve is a partner.",
  },
  {
    Icon: Scale,
    title: "Radical transparency",
    text: "We publish our audited accounts, reports and policies for anyone to read.",
  },
  {
    Icon: Target,
    title: "Outcomes over activities",
    text: "We measure what changes in people's lives, not just what we do.",
  },
  {
    Icon: ShieldCheck,
    title: "Safety always",
    text: "Children and vulnerable adults are protected by a strict safeguarding policy.",
  },
  {
    Icon: Users,
    title: "Local leadership",
    text: "Most of our field staff come from the villages they serve.",
  },
  {
    Icon: Sprout,
    title: "Long-term commitment",
    text: "We stay in a village for years, not weeks, until change sustains itself.",
  },
];

const theory = [
  {
    step: "Inputs",
    text: "Trained local facilitators, health workers, learning kits, nutrition supplies and donor funds.",
  },
  {
    step: "Activities",
    text: "Evening classes, health camps, self-help groups, skills training and tree plantation.",
  },
  {
    step: "Outcomes",
    text: "Children read at grade level, anaemia falls, women save and earn, groundwater recovers.",
  },
  {
    step: "Impact",
    text: "Families break the cycle of poverty and communities lead their own development.",
  },
];

const awards = [
  "Free health camp for 170 workers — Dainik Bhaskar, 7 September 2026",
  "Health camp for 127 villagers in Morkheri — Amar Ujala, Punjab Kesari and Haribhoomi, 12 October 2026",
  "Potholes filled on the IMT road — Punjab Kesari, 5 October 2026",
  "Cleanliness and plant-care drive at Sahas Chowk, IMT — Punjab Kesari and Dainik Bhaskar, 26 October 2026",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Young volunteers, real work, right here in Rohtak"
        eyebrow="About Sahas"
        intro={`${site.name} is a volunteer-led non-profit based in Rohtak since ${site.founded}. SAHAS stands for "Spreading Around Happiness And Smiles" — and "sahas" also means courage: the courage to step up for our city and its people.`}
        crumbs={crumbs}
        image="fieldTeam"
      />

      <section className="section">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <Reveal className="bg-brand h-full rounded-3xl p-8 text-white sm:p-10">
            <Compass aria-hidden className="text-gold size-10" />
            <h2 className="mt-5 text-(length:--text-h3) font-semibold text-white">Our mission</h2>
            <p className="mt-3 text-lg text-white/90">{site.mission}</p>
          </Reveal>
          <Reveal className="bg-accent-soft h-full rounded-3xl p-8 sm:p-10" delay={0.05}>
            <Eye aria-hidden className="text-accent size-10" />
            <h2 className="mt-5 text-(length:--text-h3) font-semibold">Our vision</h2>
            <p className="mt-3 text-lg">{site.vision}</p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading
              eyebrow="Our journey"
              title="From a courtyard class to 180 communities"
            />
            <div className="shadow-lift mt-8 overflow-hidden rounded-3xl">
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
              <li key={title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
                <Icon aria-hidden className="text-brand size-9" />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="text-ink-soft mt-2">{text}</p>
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
              <li key={t.step} className="shadow-soft relative rounded-2xl bg-white p-6">
                <span className="font-display text-accent/80 text-4xl font-semibold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-xl font-semibold">{t.step}</h3>
                <p className="text-ink-soft mt-2">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Recognition" title="Recognised in the press" />
            <ul className="mt-8 space-y-4">
              {awards.map((a) => (
                <li key={a} className="border-line flex gap-4 rounded-2xl border bg-white p-5">
                  <Award aria-hidden className="text-gold size-6 shrink-0" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="shadow-soft rounded-3xl bg-white p-8 sm:p-10">
            <h2 className="text-(length:--text-h3) font-semibold">Meet the people behind Sahas</h2>
            <p className="text-ink-soft mt-3">
              Our founders, leadership team, board of trustees and advisors bring decades of
              experience in education, public health, finance and law.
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
