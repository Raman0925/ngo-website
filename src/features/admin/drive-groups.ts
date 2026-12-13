import type { Drive } from "~/lib/supabase/database.types";

export type DriveTab = "upcoming" | "drafts" | "past";

export const TAB_LABELS: Record<DriveTab, string> = {
  upcoming: "Upcoming",
  drafts: "Drafts",
  past: "Past",
};

const time = (iso: string) => new Date(iso).getTime();

export function groupDrives(drives: Drive[], now: Date = new Date()): Record<DriveTab, Drive[]> {
  const soonestFirst = (a: Drive, b: Drive) => time(a.starts_at) - time(b.starts_at);
  const inTab = (tab: DriveTab) => drives.filter((d) => tabFor(d, now) === tab);
  return {
    upcoming: inTab("upcoming").sort(soonestFirst),
    drafts: inTab("drafts").sort(soonestFirst),
    past: inTab("past").sort((a, b) => soonestFirst(b, a)),
  };
}

export function tabFor(drive: Pick<Drive, "status" | "ends_at">, now: Date = new Date()): DriveTab {
  if (drive.status === "draft") return "drafts";
  return time(drive.ends_at) >= now.getTime() ? "upcoming" : "past";
}
