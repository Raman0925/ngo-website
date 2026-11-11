import { Calendar, CalendarPlus, Clock, ExternalLink as ExternalIcon, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Route } from "./+types/event-detail";
import { NotFoundView } from "~/components/layout/not-found-view";
import { PageHeader } from "~/components/layout/page-header";
import { CtaBand } from "~/components/sections/blocks";
import { ExternalLink } from "~/components/shared/misc";
import { ShareButtons } from "~/components/shared/share-buttons";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { getEvent } from "~/content/misc";
import { site } from "~/content/site";
import { googleCalendarUrl, isPast, toIcsEvent } from "~/features/events/helpers";
import { whatsappUrl } from "~/lib/contact-links";
import { formatDate, formatTime } from "~/lib/format";
import { downloadIcs } from "~/lib/ics";
import { ROUTES } from "~/lib/routes";
import { breadcrumbLd, eventLd, seo } from "~/lib/seo";

export const meta: Route.MetaFunction = ({ params }) => {
  const event = getEvent(params.slug);
  if (!event) return seo({ title: "Event not found", description: "This event could not be found.", path: `/events/${params.slug}`, noindex: true });
  const path = ROUTES.event(event.slug);
  return seo({
    title: `${event.title} — ${formatDate(event.start)}`,
    description: `${event.summary} ${event.venue}, ${formatDate(event.start)}.`,
    path,
    image: event.image,
    jsonLd: [
      eventLd({ ...event, description: event.summary, path }),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Events", path: "/events" },
        { name: event.title, path },
      ]),
    ],
  });
};

export default function EventDetail({ params }: Route.ComponentProps) {
  const event = getEvent(params.slug);
  const [past, setPast] = useState(() => (event ? isPast(event) : false));
  useEffect(() => {
    if (event) setPast(isPast(event, new Date()));
  }, [event]);
  if (!event) return <NotFoundView />;
  const path = ROUTES.event(event.slug);
  const sameDay = formatDate(event.start) === formatDate(event.end);

  return (
    <>
      <PageHeader
        title={event.title}
        intro={event.summary}
        image={event.image}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Events", path: "/events" },
          { name: event.title, path },
        ]}
      />
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_22rem]">
          <div>
            {past && <Badge tone="neutral">This event has ended</Badge>}
            <div className="prose-page mt-4">
              {event.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-10 border-t border-line pt-6">
              <ShareButtons path={path} title={event.title} />
            </div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
              <h2 className="font-display text-xl font-semibold">Event details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex gap-3">
                  <Calendar aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div>
                    <dt className="font-semibold">Date</dt>
                    <dd className="text-ink-soft">
                      <time dateTime={event.start}>{formatDate(event.start)}</time>
                      {!sameDay && (
                        <>
                          {" "}– <time dateTime={event.end}>{formatDate(event.end)}</time>
                        </>
                      )}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div>
                    <dt className="font-semibold">Time</dt>
                    <dd className="text-ink-soft">
                      {formatTime(event.start)} – {formatTime(event.end)} IST
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div>
                    <dt className="font-semibold">Venue</dt>
                    <dd className="text-ink-soft">
                      {event.venue}
                      <br />
                      {event.address}
                    </dd>
                  </div>
                </div>
              </dl>

              {!past && (
                <div className="mt-6 space-y-3">
                  {event.registerUrl ? (
                    <Button asChild className="w-full" size="lg">
                      <ExternalLink href={event.registerUrl}>
                        Register now <ExternalIcon aria-hidden />
                      </ExternalLink>
                    </Button>
                  ) : (
                    <Button asChild variant="whatsapp" className="w-full" size="lg">
                      <ExternalLink href={whatsappUrl(`Hello ${site.shortName}! I'd like to attend "${event.title}" on ${formatDate(event.start)}. Please register me.`)}>
                        <MessageCircle aria-hidden /> RSVP on WhatsApp
                      </ExternalLink>
                    </Button>
                  )}
                  <Button type="button" variant="secondary" className="w-full" onClick={() => downloadIcs(toIcsEvent(event))}>
                    <CalendarPlus aria-hidden /> Add to calendar (.ics)
                  </Button>
                  <Button asChild variant="ghost" className="w-full">
                    <ExternalLink href={googleCalendarUrl(event)}>Add to Google Calendar</ExternalLink>
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
