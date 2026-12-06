import type { IcsEvent } from "~/lib/ics";
import { absoluteUrl } from "~/lib/seo";
import type { Drive } from "~/lib/supabase/database.types";
import { driveLocation } from "./helpers";
import { ACTIVITY_LABELS } from "./shared";

type CalendarDrive = Pick<
  Drive,
  | "id"
  | "title"
  | "activity"
  | "starts_at"
  | "ends_at"
  | "place"
  | "address"
  | "meeting_point"
  | "what_to_bring"
>;

/** Plain-text details for calendar entries. */
function driveDetails(drive: CalendarDrive): string {
  return [
    ACTIVITY_LABELS[drive.activity],
    drive.meeting_point && `Meeting point: ${drive.meeting_point}`,
    drive.what_to_bring && `What to bring: ${drive.what_to_bring}`,
    absoluteUrl("/events"),
  ]
    .filter(Boolean)
    .join("\n");
}

export function toIcsEvent(drive: CalendarDrive): IcsEvent {
  return {
    uid: `drive-${drive.id}@sahaswelfaresociety.in`,
    title: drive.title,
    description: driveDetails(drive),
    location: driveLocation(drive),
    start: drive.starts_at,
    end: drive.ends_at,
    url: absoluteUrl("/events"),
  };
}

const gcalDate = (iso: string) =>
  new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

/** "Add to Google Calendar" link with the drive pre-filled. */
export function googleCalendarUrl(drive: CalendarDrive): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: drive.title,
    dates: `${gcalDate(drive.starts_at)}/${gcalDate(drive.ends_at)}`,
    details: driveDetails(drive),
    location: driveLocation(drive),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
