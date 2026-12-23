import { ArrowRight, Briefcase, Building2, HandHeart, Heart, Megaphone } from "lucide-react";
import { Link } from "react-router";
import { PageHeader } from "~/components/layout/page-header";
import { Img } from "~/components/shared/img";
import { Reveal } from "~/components/shared/misc";
import { CtaBand } from "~/components/sections/blocks";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Get Involved — Donate, Volunteer, Partner",
    description:
      "Ways to support Sahas Welfare Society: donate, volunteer on the ground or remotely, partner for CSR, start a fundraiser or join our team.",
    path: ROUTES.getInvolved,
    image: "fieldPair",
    jsonLd: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Get Involved", path: ROUTES.getInvolved },
      ]),
    ],
  });
}

const ways = [
  {
    Icon: Heart,
    title: "Donate",
    text: "Give once or monthly by UPI or bank transfer. We send a receipt for every gift.",
    href: ROUTES.donate,
    image: "fieldWatering",
  },
  {
    Icon: HandHeart,
    title: "Volunteer",
    text: "Sign up, register for a drive near you and join our WhatsApp Community.",
    href: ROUTES.volunteer,
    image: "fieldPlantingRow",
  },
  {
    Icon: Building2,
    title: "Partner / CSR",
    text: "CSR projects and employee volunteering, with a clear budget and regular updates.",
    href: ROUTES.partner,
    image: "fieldTeam",
  },
  {
    Icon: Megaphone,
    title: "Fundraise",
    text: "Turn your birthday, run or office event into a fundraiser for Sahas.",
    href: ROUTES.fundraise,
    image: "fieldHose",
  },
  {
    Icon: Briefcase,
    title: "Careers",
    text: "See internships and open roles with our team.",
    href: ROUTES.careers,
    image: "fieldDigging",
  },
];

export default function GetInvolved() {
  return (
    <>
      <PageHeader
        eyebrow="Get involved"
        title="There's a place for everyone in this work"
        intro="Whether you have ₹500, an hour a week or a company CSR budget — here's how you can help."
        image="fieldPair"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Get Involved", path: ROUTES.getInvolved },
        ]}
      />
      <section className="section">
        <ul className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ways.map(({ Icon, title, text, href, image }, i) => (
            <Reveal key={title} delay={i * 0.05}>
              <li className="group border-line shadow-soft hover:shadow-lift relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all hover:-translate-y-1">
                <div className="aspect-[16/9] overflow-hidden">
                  <Img
                    id={image}
                    ratio="16/9"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <Icon aria-hidden className="text-accent size-8" />
                  <h2 className="mt-3 text-xl font-semibold">
                    <Link to={href} className="after:absolute after:inset-0 after:content-['']">
                      {title}
                    </Link>
                  </h2>
                  <p className="text-ink-soft mt-2 flex-1">{text}</p>
                  <span className="text-brand mt-4 inline-flex items-center gap-1.5 font-semibold">
                    Get started{" "}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>
      <CtaBand />
    </>
  );
}
