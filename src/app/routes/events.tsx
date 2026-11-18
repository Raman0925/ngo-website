import { useEffect, useState } from "react";
import type { Route } from "./+types/events";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { EventCard } from "~/components/sections/cards";
import { EmptyState } from "~/components/shared/misc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { splitEvents } from "~/features/events/helpers";
import { breadcrumbLd, seo } from "~/lib/seo";
import type { EventItem } from "~/types";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Events", path: "/events" },
];

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Events — Charity Runs, Melas and Volunteer Drives in Rohtak",
    description:
      "Join Sahas Welfare Society events in Rohtak, Haryana: Run for Shiksha, Sakhi Mela, plantation drives and more. See upcoming and past events and add them to your calendar.",
    path: "/events",
    image: "friendsSunset",
    jsonLd: [breadcrumbLd(crumbs)],
  });

function Grid({ items, empty }: { items: EventItem[]; empty: string }) {
  if (items.length === 0)
    return (
      <EmptyState title={empty}>Follow us on WhatsApp to hear about new events first.</EmptyState>
    );
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((e) => (
        <EventCard key={e.slug} event={e} />
      ))}
    </div>
  );
}

export default function Events() {
  // The prerendered HTML is split by the build date; re-split on the client with today's date.
  const [split, setSplit] = useState(() => splitEvents());
  useEffect(() => setSplit(splitEvents(new Date())), []);

  return (
    <>
      <PageHeader
        title="Events"
        eyebrow="Join us"
        intro="Run, shop, plant and celebrate with us. Every event raises funds or volunteers for our programs."
        crumbs={crumbs}
      />
      <section className="section">
        <div className="container-page">
          <Tabs defaultValue="upcoming">
            <TabsList aria-label="Filter events">
              <TabsTrigger value="upcoming">Upcoming ({split.upcoming.length})</TabsTrigger>
              <TabsTrigger value="past">Past ({split.past.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="upcoming" className="mt-10 focus:outline-none">
              <Grid items={split.upcoming} empty="No upcoming events right now" />
            </TabsContent>
            <TabsContent value="past" className="mt-10 focus:outline-none">
              <Grid items={split.past} empty="No past events yet" />
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <CtaBand
        title="Want to host an event for Sahas?"
        text="Schools, companies and community groups can organise a fundraiser or volunteering day with our support."
      />
    </>
  );
}
