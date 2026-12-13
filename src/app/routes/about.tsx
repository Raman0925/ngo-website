import {
  Award,
  Compass,
  Eye,
  Handshake,
  MapPin,
  Newspaper,
  Repeat,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/about";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand, Timeline } from "~/components/sections/blocks";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { headlineStats } from "~/content/misc";
import { pressClippings, pressOutlets } from "~/content/press";
import { site } from "~/content/site";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About us", path: "/about" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "About Us – Our Story & Mission",
    description:
      "Sahas Welfare Society is a volunteer-led NGO started in 2019. Read our story, mission and values: plantation drives, free health camps and clean-ups.",
    path: "/about",
    image: "fieldTeam",
    jsonLd: [breadcrumbLd(crumbs)],
  });

/** 2019–2025 from the team; 2026 milestones verified from our Instagram and newspaper coverage. */
const timeline = [
  {
    year: "2019",
    title: "The first step",
    text: "A group of young volunteers comes together as SAHAS — Spreading Around Happiness And Smiles.",
  },
  {
    year: "2020",
    title: "1,000+ saplings",
    text: "Our first big plantation drives put more than 1,000 saplings in the ground.",
  },
  {
    year: "2021",
    title: "Trees, health and safer roads",
    text: "1,000+ more saplings planted, health check-ups for the community, and road-safety awareness sessions in schools.",
  },
  {
    year: "2022",
    title: "Caring for every life",
    text: "Rescued injured birds and animals, planted 1,000+ saplings, ran a free medical camp and cleaned up local parks.",
  },
  {
    year: "2023",
    title: "2,000+ saplings",
    text: "Our biggest planting year yet, alongside health check-ups, park clean-ups and care for birds and stray animals.",
  },
  {
    year: "2024",
    title: "Keeping it going",
    text: "1,000+ saplings planted, with regular health check-ups, cleanliness drives and road-safety awareness for students.",
  },
  {
    year: "2025",
    title: "3,000+ saplings",
    text: "Our largest plantation effort so far, plus free medical camps, clean-ups of parks and public spaces, and animal rescue.",
  },
  {
    year: "Jul 2026",
    title: "Planting roots",
    text: "Plantation drives in the IMT area and on Kargil Vijay Diwas at Oxygen Stadium; 101 saplings planted with students at the government school in Kharak Jatan.",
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
    text: `Our work has been reported ${pressClippings.length} times by ${pressOutlets.slice(0, -1).join(", ")} and ${pressOutlets[pressOutlets.length - 1]}.`,
  },
];

const drives = headlineStats.find((s) => s.label === "community drives");

const values = [
  {
    Icon: Repeat,
    title: "We come back",
    text: "We return to the saplings we plant and the spots we clean, to weed, water and protect them.",
  },
  {
    Icon: MapPin,
    title: "We go where people are",
    text: "Health camps at the labour chowk and in villages, so people don't have to lose a day's wages to see a doctor.",
  },
  {
    Icon: Users,
    title: "Anyone can help",
    text: "Students, families and doctors join our drives. No experience needed.",
  },
  {
    Icon: Handshake,
    title: "Together with the community",
    text: "We plant with schools and sports clubs, and raise road problems with the authorities.",
  },
  {
    Icon: Newspaper,
    title: "Work you can see",
    text: "We share our drives on Instagram, and local newspapers have reported our work again and again.",
  },
  {
    Icon: ShieldCheck,
    title: "Safety always",
    text: "Children join our drives only with adults, and our safeguarding policy protects them.",
  },
];

const howWeWork = [
  {
    step: "Spot a need",
    text: "A dangerous pothole, saplings nobody is watering, workers who never get a check-up.",
  },
  {
    step: "Plan a drive",
    text: "We line up volunteers, doctors or a partner school, and use donations to buy saplings, medicines and material.",
  },
  {
    step: "Show up",
    text: "Volunteers do the work on the ground, usually at weekends, and anyone can join in.",
  },
  {
    step: "Come back",
    text: "We return to look after what we started, and raise bigger problems with the authorities.",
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
        title="Young volunteers, real work, right where we live"
        eyebrow="About Sahas"
        intro={`${site.name} is a volunteer-led non-profit founded in ${site.founded}. SAHAS stands for "Spreading Around Happiness And Smiles" — and "sahas" also means courage: the courage to step up for our city and its people.`}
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
              title={
                drives
                  ? `From a group of volunteers in ${site.founded} to ${drives.value}+ community drives`
                  : `Volunteers at work since ${site.founded}`
              }
            />
            <div className="shadow-lift mt-8 overflow-hidden rounded-3xl">
              <Img id="kargilPlantation" ratio="4/3" sizes="(min-width: 1024px) 40vw, 100vw" />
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
            eyebrow="How we work"
            title="From a problem we spot to a place we keep looking after"
            intro="Every drive follows the same simple steps, whether it is a plantation, a health camp, a clean-up or a pothole."
            align="center"
          />
          <ol className="mt-12 grid gap-4 md:grid-cols-4">
            {howWeWork.map((t, i) => (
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
              Meet the founders and team who plan our drives, and see our reports and certificates.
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
