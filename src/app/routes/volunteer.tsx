import { BookOpen, Calendar, Clock, HeartPulse, Laptop, LifeBuoy, Sprout } from "lucide-react";
import { PageHeader } from "~/components/layout/page-header";
import { Img } from "~/components/shared/img";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Testimonials } from "~/components/sections/testimonials";
import { VolunteerForm } from "~/features/forms/volunteer-form";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Volunteer With an NGO in Rohtak, Haryana",
    description:
      "Volunteer with Sahas Welfare Society — teach children, support health camps, join plantation drives in Rohtak, or volunteer remotely with your skills. Certificates for 20+ hours.",
    path: ROUTES.volunteer,
    image: "volunteerShirt",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Get Involved", path: ROUTES.getInvolved },
        { name: "Volunteer", path: ROUTES.volunteer },
      ]),
    ],
  });
}

const roles = [
  {
    Icon: BookOpen,
    title: "Shiksha Kendra tutor",
    commitment: "2–4 hrs / week",
    text: "Help children with reading and maths in evening or weekend classes.",
  },
  {
    Icon: HeartPulse,
    title: "Health camp support",
    commitment: "1 day / month",
    text: "Registration, crowd management and records at mobile health camps.",
  },
  {
    Icon: Sprout,
    title: "Plantation drives",
    commitment: "Seasonal weekends",
    text: "Plant and care for native trees with villages and schools.",
  },
  {
    Icon: Calendar,
    title: "Events",
    commitment: "One-time",
    text: "Support Run for Shiksha, Sakhi Mela and our Annual Day.",
  },
  {
    Icon: LifeBuoy,
    title: "Relief",
    commitment: "On call",
    text: "Pack and distribute relief kits during floods and heatwaves.",
  },
  {
    Icon: Laptop,
    title: "Remote / skills-based",
    commitment: "Flexible",
    text: "Design, writing, translation, online tutoring, data and tech.",
  },
];

const steps = [
  "Send the form below on WhatsApp or email",
  "Our volunteer coordinator calls you within 3 working days",
  "Attend a 1-hour orientation (online or in Rohtak)",
  "Start volunteering — and get a certificate after 20 hours",
];

export default function Volunteer() {
  return (
    <>
      <PageHeader
        eyebrow="Volunteer"
        title="Give a few hours. Change someone's year."
        intro="Join 1,500+ volunteers who teach, heal, plant and organise with Sahas — in Haryana or from anywhere online."
        image="volunteerShirt"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Get Involved", path: ROUTES.getInvolved },
          { name: "Volunteer", path: ROUTES.volunteer },
        ]}
      />

      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Roles"
            title="Ways to volunteer"
            intro="Choose what fits your skills and schedule."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map(({ Icon, title, commitment, text }, i) => (
              <Reveal key={title} delay={i * 0.04}>
                <li className="border-line shadow-soft h-full rounded-2xl border bg-white p-6">
                  <Icon aria-hidden className="text-accent size-8" />
                  <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                  <p className="text-brand mt-1 flex items-center gap-1.5 text-sm font-semibold">
                    <Clock aria-hidden className="size-4" /> {commitment}
                  </p>
                  <p className="text-ink-soft mt-3">{text}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials />

      <section className="section" id="apply">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading eyebrow="Apply" title="Sign up to volunteer" />
            <ol className="mt-8 space-y-4">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="bg-accent flex size-9 shrink-0 items-center justify-center rounded-full font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="pt-1.5">{s}</span>
                </li>
              ))}
            </ol>
            <div className="shadow-soft mt-10 hidden overflow-hidden rounded-3xl lg:block">
              <Img id="youthGroup" ratio="4/3" sizes="40vw" />
            </div>
          </div>
          <div className="border-line shadow-lift rounded-3xl border bg-white p-6 sm:p-8">
            <VolunteerForm />
          </div>
        </div>
      </section>
    </>
  );
}
