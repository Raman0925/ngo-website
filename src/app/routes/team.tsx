import { Linkedin } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/team";
import { PageHeader } from "~/components/layout/page-header";
import { Reveal, SectionHeading } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { MemberPhoto } from "~/features/team/member-photo";
import { groupMembers } from "~/features/team/members";
import { useTeam } from "~/features/team/use-team";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About us", path: "/about" },
  { name: "Our team", path: "/about/team" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Our Team – Founders, Leadership & Board of Trustees",
    description:
      "Meet the founders, leadership team, board of trustees and advisors who guide Sahas Welfare Society's health camps, plantation, clean-up, road-safety and animal-care drives.",
    path: "/about/team",
    jsonLd: [breadcrumbLd(crumbs)],
  });

export default function TeamPage() {
  // The site's own team, replaced in the browser by people published from /admin.
  const groups = groupMembers(useTeam(), (m) => m.group);
  return (
    <>
      <PageHeader
        title="The people who make Sahas work"
        eyebrow="Our team"
        intro="A small, committed team of professionals and community leaders — guided by an independent board that meets every quarter."
        crumbs={crumbs}
      />
      {groups.map(({ group, members }, gi) => (
        <section key={group} className={gi % 2 === 1 ? "section bg-white" : "section"}>
          <div className="container-page">
            <SectionHeading title={group} className="[&_h2]:text-(length:--text-h3)" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((m, i) => (
                <li key={m.key}>
                  <Reveal
                    delay={i * 0.04}
                    className="border-line shadow-soft flex h-full flex-col rounded-2xl border bg-white p-6"
                  >
                    <div className="flex items-center gap-4">
                      {/* The name is right beside the photo, so the photo needs no alt text of its own. */}
                      <MemberPhoto name={m.name} photoUrl={m.photoUrl} alt="" className="size-16" />
                      <div>
                        <h3 className="text-lg font-semibold">{m.name}</h3>
                        <p className="text-accent text-sm font-semibold">{m.role}</p>
                      </div>
                    </div>
                    {m.bio && <p className="text-ink-soft mt-4 flex-1">{m.bio}</p>}
                    {m.linkedin && (
                      <a
                        href={m.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand mt-4 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                      >
                        <Linkedin aria-hidden className="size-4" />
                        {m.name} on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <section className="section bg-brand-soft/60">
        <div className="container-page text-center">
          <h2 className="text-(length:--text-h2) font-semibold">Want to work with us?</h2>
          <p className="text-ink-soft mx-auto mt-3 max-w-xl">
            We are always looking for passionate people to join our team.
          </p>
          <Button asChild variant="brand" size="lg" className="mt-8">
            <Link to={ROUTES.careers}>See open roles</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
