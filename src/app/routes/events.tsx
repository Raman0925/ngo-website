import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { SectionHeading } from "~/components/shared/misc";
import { useAuth } from "~/features/auth/use-auth";
import { PastDrives, UpcomingDrives } from "~/features/drives/drive-lists";
import { useDrives } from "~/features/drives/use-drives";
import { WhatsAppCommunityButton } from "~/features/drives/whatsapp-community";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, seo } from "~/lib/seo";

const crumbs = [
  { name: "Home", path: ROUTES.home },
  { name: "Volunteer drives", path: ROUTES.events },
];

export function meta() {
  return seo({
    title: "Volunteer Drives — Plantation, Clean-ups and Health Camps",
    description:
      "Join a Sahas Welfare Society volunteer drive this weekend: sapling plantation, clean-ups, health camps and more. See the schedule and register in a minute.",
    path: ROUTES.events,
    image: "seedlings",
    jsonLd: [breadcrumbLd(crumbs)],
  });
}

export default function Events() {
  // Drives load in the browser after the prerendered shell appears.
  const { state, reload, addTaken } = useDrives();
  const { user } = useAuth();
  const past = state.status === "ready" ? state.past : [];
  const unavailable = state.status === "unavailable";

  return (
    <>
      <PageHeader
        title="Volunteer drives"
        eyebrow="Join us every weekend"
        intro={
          unavailable
            ? "Plant saplings, clean up our parks, help at health camps. Join the WhatsApp Community to hear about the next drive."
            : "Plant saplings, clean up our parks, help at health camps. Pick a drive and register in a minute — no account needed."
        }
        image="seedlings"
        crumbs={crumbs}
      >
        {/* Without a backend, the fallback below already shows the WhatsApp button. */}
        {!unavailable && <WhatsAppCommunityButton />}
      </PageHeader>

      <section className="section" aria-labelledby="upcoming-drives">
        <div className="container-page">
          <SectionHeading id="upcoming-drives" eyebrow="Upcoming" title="Upcoming drives" />
          <div className="mt-10">
            <UpcomingDrives state={state} user={user} onRegistered={addTaken} onRetry={reload} />
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="section bg-muted/60" aria-labelledby="past-drives">
          <div className="container-page">
            <SectionHeading
              id="past-drives"
              eyebrow="Results"
              title="Past drives"
              intro="What volunteers like you made happen."
            />
            <div className="mt-10">
              <PastDrives drives={past} />
            </div>
          </div>
        </section>
      )}

      <CtaBand
        title="Want to run a drive with your school or company?"
        text="We help schools, companies and resident groups organise plantation and clean-up drives in their area."
      />
    </>
  );
}
