import { events } from "~/content/misc";
import { absoluteUrl } from "~/lib/seo";
import type { EventItem } from "~/types";
import type { IcsEvent } from "~/lib/ics";

/** Split events into upcoming (soonest first) and past (most recent first) relative to `now`. */
export function splitEvents(now: Date = new Date()): { upcoming: EventItem[]; past: EventItem[] } {
  const t = now.getTime();
  const upcoming = events.filter((e) => new Date(e.end).getTime() >= t).sort((a, b) => a.start.localeCompare(b.start));
  const past = events.filter((e) => new Date(e.end).getTime() < t).sort((a, b) => b.start.localeCompare(a.start));
  return { upcoming, past };
}

export function isPast(event: EventItem, now: Date = new Date()): boolean {
  return new Date(event.end).getTime() < now.getTime();
}

export function toIcsEvent(e: EventItem): IcsEvent {
  return {
    uid: `${e.slug}@sahaswelfare.org`,
    title: e.title,
    description: e.summary,
    location: `${e.venue}, ${e.address}`,
    start: e.start,
    end: e.end,
    url: absoluteUrl(`/events/${e.slug}`),
  };
}

const gcalDate = (iso: string) =>
  new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** "Add to Google Calendar" deep link. */
export function googleCalendarUrl(e: EventItem): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${gcalDate(e.start)}/${gcalDate(e.end)}`,
    details: `${e.summary}\n\n${absoluteUrl(`/events/${e.slug}`)}`,
    location: `${e.venue}, ${e.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
