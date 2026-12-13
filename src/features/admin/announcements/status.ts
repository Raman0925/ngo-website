import type { Announcement } from "~/lib/supabase/database.types";

export type AnnouncementStatus = "live" | "draft" | "ended";

export const STATUS_LABELS: Record<AnnouncementStatus, string> = {
  live: "Live",
  draft: "Draft",
  ended: "Ended",
};

export function announcementStatus(
  a: Pick<Announcement, "published" | "ends_at">,
  now: Date = new Date(),
): AnnouncementStatus {
  if (a.ends_at && new Date(a.ends_at).getTime() <= now.getTime()) return "ended";
  return a.published ? "live" : "draft";
}
