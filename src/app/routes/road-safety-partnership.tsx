import {
  BarChart3,
  Bike,
  CalendarRange,
  CheckCircle2,
  ClipboardCheck,
  Construction,
  Eye,
  GraduationCap,
  Landmark,
  Megaphone,
  Newspaper,
  ShieldCheck,
  TrafficCone,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Img } from "~/components/shared/img";
import { ExternalLink, Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { pressClippings } from "~/content/press";
import { site } from "~/content/site";
import { workVideos } from "~/content/videos";
import { PartnerForm } from "~/features/forms/partner-form";
import { PressWall } from "~/features/press/press-wall";
import { VideoWall } from "~/features/videos/video-wall";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Get Involved", path: ROUTES.getInvolved },
  { name: "Partner with Us", path: ROUTES.partner },
  { name: "Road-safety partnership", path: ROUTES.roadSafetyPartnership },
];

export function meta() {
  return seo({
    title: "Road-Safety CSR Partnership Proposal",
    description:
      "A road-safety programme for companies in and around IMT, Haryana: pothole and black-spot response, helmet and seat-belt drives, school sessions and driver safety, run by Sahas Welfare Society volunteers.",
    path: ROUTES.roadSafetyPartnership,
    image: "roadSafetyDrive",
    jsonLd: [breadcrumbLd(crumbs)],
  });
}

const nationalFacts = [
  { value: "5,03,945", label: "road accidents in India in 2025" },
  { value: "1,84,769", label: "people killed on Indian roads in 2025" },
  { value: "59,161", label: "deaths of people not wearing a helmet" },
  { value: "14,712", label: "deaths of people not wearing a seat belt" },
];

const trackRecord = [
  {
    Icon: Construction,
    title: "100+ potholes fixed",
    text: "Our volunteers fill dangerous potholes, including on the main IMT road near the stadium, which Punjab Kesari reported in October 2026.",
  },
  {
    Icon: ShieldCheck,
    title: "A sapling for every seat belt",
    text: "At our road-safety drives, we thank drivers who are wearing their seat belt with a sapling.",
  },
  {
    Icon: GraduationCap,
    title: "200 children taught",
    text: "We teach schoolchildren the rules of the road, so they stay safe and take the habits home.",
  },
  {
    Icon: TrafficCone,
    title: "Reflector boards at Sahas Chowk",
    text: "We look after this roundabout in IMT and have put up reflective boards there, to help drivers spot it at night.",
    link: {
      href: "https://maps.app.goo.gl/vr9aDK3sHw9dPiHN8",
      label: "See Sahas Chowk on Google Maps",
    },
  },
  {
    Icon: Landmark,
    title: "Pressing for proper repairs",
    text: "We raise road problems with the authorities and follow up until they are repaired.",
  },
];

const components = [
  {
    Icon: Construction,
    title: "Pothole and black-spot response",
    text: "Walk the roads around your plant with your team, map dangerous potholes and black spots, fill what can be filled safely with the road authority's permission, and report the rest to the authorities until they are fixed.",
  },
  {
    Icon: Bike,
    title: "Helmet and seat-belt drives",
    text: "Regular drives at factory gates, chowks and busy junctions. We thank riders and drivers who wear a helmet or seat belt, and talk to those who don't.",
  },
  {
    Icon: GraduationCap,
    title: "Road safety in schools",
    text: "Interactive sessions for students in nearby government and private schools: crossing roads, cycling, and why helmets and seat belts matter.",
  },
  {
    Icon: Eye,
    title: "Driver safety and health camps",
    text: "Sessions for your truck, bus and cab drivers and contract workers, alongside free health check-ups by our volunteer doctors, as at our existing health camps.",
  },
  {
    Icon: Users,
    title: "Employee volunteering",
    text: "Your employees join the drives, school sessions and road surveys, so the programme is visibly yours.",
  },
  {
    Icon: Megaphone,
    title: "Awareness in the community",
    text: "Banners, short videos for social media and talks in villages and resident groups, so the message reaches beyond the drive.",
  },
];

const fiveEs = [
  {
    title: "Education",
    text: "School sessions, driver sessions and awareness drives at junctions and in villages.",
  },
  {
    title: "Engineering",
    text: "Potholes and black spots mapped and repaired, and reflector boards where drivers need them.",
  },
  {
    title: "Enforcement",
    text: "Helmet and seat-belt drives that support the traffic police and encourage people to follow the rules.",
  },
  {
    title: "Emergency care",
    text: "First-aid sessions for drivers and volunteers can be added with a qualified training partner.",
  },
  {
    title: "Evaluation",
    text: "Helmet and seat-belt counts before and after, shared with you in quarterly updates.",
  },
];

const phases = [
  {
    when: "Months 1–2",
    title: "Survey and baseline",
    text: "Agree the area with your team, map potholes and black spots, list schools, and count how many riders and drivers wear helmets and seat belts at chosen junctions.",
  },
  {
    when: "Months 3–10",
    title: "Drives on the ground",
    text: "Regular helmet and seat-belt drives, school sessions, driver sessions and pothole work, with your employees taking part.",
  },
  {
    when: "Months 11–12",
    title: "Measure and report",
    text: "Repeat the junction counts, compare them with the baseline and share an end-of-year report with photographs and next steps.",
  },
];

const measures = [
  "Potholes and black spots mapped, filled or fixed by the authorities",
  "Riders and drivers reached at helmet and seat-belt drives",
  "Helmet and seat-belt use at chosen junctions, before and after",
  "Schools covered and students who attend a session",
  "Drivers and workers who attend a safety session or health check-up",
  "Employee volunteer hours",
];

const partnerGets = [
  "A detailed proposal with budget, timeline and targets agreed with your team",
  "A named contact at Sahas for the whole programme",
  "Quarterly updates with numbers and photographs",
  "An end-of-year impact report for your CSR records",
  "Co-branded banners and material at every drive",
  "A separate account of programme spend with bills, and utilisation certificates for each tranche",
  "Volunteering opportunities for your employees and leadership",
];

export default function RoadSafetyPartnershipPage() {
  const clippings = pressClippings.filter(
    (c) =>
      c.topic === "Road Safety" || c.slug === "bhaskar-2026-10-26-chowk-cleanliness-plant-care",
  );
  const videos = workVideos.filter((v) => v.topic === "Road Safety");

  return (
    <>
      <PageHeader
        eyebrow="Road-safety partnership proposal"
        title="Safer roads around your plant, built with your people"
        intro="A one-year road-safety programme for companies in and around IMT, run by the volunteers who already fill potholes, run seat-belt drives and teach road safety in schools here."
        image="roadSafetyDrive"
        crumbs={crumbs}
      >
        <Button asChild size="lg">
          <a href="#enquire">Discuss the proposal</a>
        </Button>
        <Button asChild size="lg" variant="outlineLight">
          <Link to={ROUTES.program("safer-roads")}>See our road-safety work</Link>
        </Button>
      </PageHeader>

      <section className="section" aria-labelledby="why-heading">
        <div className="container-page">
          <SectionHeading
            id="why-heading"
            eyebrow="Why it matters"
            title="Road accidents are a workplace issue"
            intro="Your employees, drivers and contract workers travel the same roads every day. Many ride two-wheelers, some after late shifts."
          />
          <dl className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {nationalFacts.map((f) => (
              <div
                key={f.label}
                className="bg-brand-soft/60 flex flex-col-reverse justify-end gap-1 rounded-2xl p-4 sm:p-6"
              >
                <dt className="text-ink-soft text-sm">{f.label}</dt>
                <dd className="font-display text-brand text-2xl leading-tight font-semibold sm:text-4xl">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-ink-soft mt-4 text-sm">
            Source: Ministry of Road Transport and Highways, Road Accidents in India 2025.
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="record-heading">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
              Our track record
            </p>
            <h2 id="record-heading" className="text-(length:--text-h2) font-semibold">
              We already do this work, on these roads
            </h2>
            <p className="text-ink-soft mt-4 text-(length:--text-lead)">
              {site.name} has run volunteer drives since {site.founded}. Road safety is one of our
              five programmes.
            </p>
            <ul className="mt-8 space-y-5">
              {trackRecord.map(({ Icon, title, text, link }) => (
                <li key={title} className="flex gap-4">
                  <Icon aria-hidden className="text-accent mt-1 size-6 shrink-0" />
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-ink-soft mt-1">{text}</p>
                    {link && (
                      <ExternalLink
                        href={link.href}
                        className="text-brand mt-1 inline-block text-sm font-semibold underline"
                      >
                        {link.label}
                      </ExternalLink>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="grid grid-cols-2 gap-4">
            {["potholeTeam", "roadSafetyKids", "maintainedSign", "roadSafetyDrive"].map((id) => (
              <div key={id} className="aspect-[3/4] overflow-hidden rounded-2xl">
                <Img id={id} ratio="3/4" sizes="(min-width: 1024px) 25vw, 50vw" />
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="programme-heading">
        <div className="container-page">
          <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
            The programme
          </p>
          <h2 id="programme-heading" className="max-w-3xl text-(length:--text-h2) font-semibold">
            Six parts, shaped around your site
          </h2>
          <p className="text-ink-soft mt-4 max-w-2xl text-(length:--text-lead)">
            Pick the parts that fit your goals. We can start with a 3-month pilot around one plant,
            then decide together on the full year. We plan every drive with the local traffic
            police's permission, and volunteers wear high-visibility vests.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {components.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal
                  delay={i * 0.04}
                  className="border-line shadow-soft h-full rounded-2xl border bg-white p-6"
                >
                  <Icon aria-hidden className="text-accent size-8" />
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="text-ink-soft mt-2">{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="five-e-heading">
        <div className="container-page">
          <SectionHeading
            id="five-e-heading"
            eyebrow="The 5E approach"
            title="Built around the five Es of road safety"
            intro="Many road-safety programmes in India are planned around these five areas. Here is what we would do in each."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {fiveEs.map((e) => (
              <li key={e.title} className="bg-brand-soft/60 rounded-2xl p-6">
                <h3 className="text-lg font-semibold">{e.title}</h3>
                <p className="text-ink-soft mt-2 text-sm">{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-muted/60" aria-labelledby="plan-heading">
        <div className="container-page">
          <SectionHeading
            id="plan-heading"
            eyebrow="How it runs"
            title="A one-year plan"
            align="center"
          />
          <ol className="mt-10 grid gap-5 lg:grid-cols-3">
            {phases.map((p, i) => (
              <li key={p.title} className="border-line shadow-soft rounded-2xl border bg-white p-6">
                <p className="text-ink-soft flex items-center gap-2 text-sm font-semibold">
                  <CalendarRange aria-hidden className="text-accent size-4" />
                  Phase {i + 1} · {p.when}
                </p>
                <h3 className="mt-3 text-xl font-semibold">{p.title}</h3>
                <p className="text-ink-soft mt-2">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="measure-heading">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">
              What we measure
            </p>
            <h2 id="measure-heading" className="text-(length:--text-h2) font-semibold">
              Numbers you can put in your CSR report
            </h2>
            <ul className="mt-8 space-y-3">
              {measures.map((m) => (
                <li key={m} className="flex gap-3">
                  <ClipboardCheck aria-hidden className="text-success mt-0.5 size-5 shrink-0" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="bg-brand rounded-3xl p-8 text-white">
            <BarChart3 aria-hidden className="text-gold size-10" />
            <h3 className="mt-4 text-2xl font-semibold text-white">What your company receives</h3>
            <ul className="mt-6 space-y-3 text-white/90">
              {partnerGets.map((g) => (
                <li key={g} className="flex gap-3">
                  <CheckCircle2 aria-hidden className="text-gold mt-0.5 size-5 shrink-0" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="trust-heading">
        <div className="container-page">
          <SectionHeading
            id="trust-heading"
            eyebrow="Who we are"
            title="A registered society you can verify"
            intro={`${site.name} is a ${site.registration.type.charAt(0).toLowerCase()}${site.registration.type.slice(1)}.`}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <p className="bg-brand-soft text-brand-dark rounded-full px-4 py-2 text-sm font-semibold">
              Registration no. {site.registration.regNo}
            </p>
            <ExternalLink
              href={site.registration.verifyUrl}
              className="border-line text-brand rounded-full border px-4 py-2 text-sm font-semibold hover:underline"
            >
              Verify on the Haryana government portal
            </ExternalLink>
            <Link
              to={ROUTES.transparency}
              className="border-line text-brand rounded-full border px-4 py-2 text-sm font-semibold hover:underline"
            >
              See our certificate
            </Link>
          </div>
          <p className="text-ink-soft mt-6 max-w-2xl">
            We will work with your CSR team to map each activity to the right Schedule VII heads and
            share the documents your compliance process needs.
          </p>
        </div>
      </section>

      {clippings.length > 0 && (
        <section className="section" aria-labelledby="road-news-heading">
          <div className="container-page">
            <p className="text-accent mb-3 flex items-center gap-2 text-sm font-bold tracking-[0.14em] uppercase">
              <Newspaper aria-hidden className="size-4" /> In the news
            </p>
            <h2 id="road-news-heading" className="text-(length:--text-h2) font-semibold">
              Our work on IMT roads and Sahas Chowk in the papers
            </h2>
            <PressWall clippings={clippings} filterable={false} className="mt-10" />
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className="section bg-white" aria-labelledby="road-videos-heading">
          <div className="container-page">
            <p className="text-accent mb-3 text-sm font-bold tracking-[0.14em] uppercase">Watch</p>
            <h2 id="road-videos-heading" className="text-(length:--text-h2) font-semibold">
              Road-safety drives, filmed by our volunteers
            </h2>
            <VideoWall videos={videos} filterable={false} pageSize={4} className="mt-10" />
          </div>
        </section>
      )}

      <section className="section" id="enquire" aria-labelledby="enquire-heading">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading
            id="enquire-heading"
            eyebrow="Next step"
            title="Let's plan it together"
            intro="Tell us where your plant is and what you would like to achieve. We'll reply within 2 working days to set up a site visit, then share an itemised plan and budget."
          />
          <div className="border-line shadow-lift rounded-3xl border bg-white p-6 sm:p-8">
            <PartnerForm subject="Road-safety partnership enquiry" />
          </div>
        </div>
      </section>
    </>
  );
}
