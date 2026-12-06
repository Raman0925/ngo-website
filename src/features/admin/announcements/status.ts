import type { Announcement } from "~/lib/supabase/database.types";

export type AnnouncementStatus = "live" | "draft" | "ended";

export const STATUS_LABELS: Record<AnnouncementStatus, string> = {
  live: "Live",
  draft: "Draft",
  ended: "Ended",
};

/**
 * Whether visitors see an announcement right now. "Ended" wins over "Draft": publishing an
 * ended announcement wouldn't show it, its date needs changing first.
 */
export function announcementStatus(
  a: Pick<Announcement, "published" | "ends_at">,
  now: Date = new Date(),
): AnnouncementStatus {
  if (a.ends_at && new Date(a.ends_at).getTime() <= now.getTime()) return "ended";
  return a.published ? "live" : "draft";
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** India date for lists, e.g. "31 Dec 2026". */
export function formatIndiaDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}
