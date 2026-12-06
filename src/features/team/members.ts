import { team as staticTeam } from "~/content/team";
import type { TeamGroup, TeamMemberRow } from "~/lib/supabase/database.types";
import { mediaUrl } from "~/lib/supabase/media";

/** Groups in the order the team page shows them. */
export const TEAM_GROUPS: TeamGroup[] = [
  "Founders",
  "Leadership",
  "Board of Trustees",
  "Advisors",
  "Volunteers",
];

/** One person as the team page shows them, from the site content or the database. */
export interface TeamCard {
  /** Unique key (the name for site content, the row id for database members). */
  key: string;
  name: string;
  role: string;
  group: TeamGroup;
  bio: string;
  linkedin?: string;
  /** Full photo URL; without one the page shows initials. */
  photoUrl?: string;
}

/** The people written into the site, shown until staff publish members from /admin. */
export const STATIC_TEAM: TeamCard[] = staticTeam.map((m) => ({ ...m, key: m.name }));

/** Lower sort_order first, then by name. Doesn't change the input. */
export function sortMembers<T extends Pick<TeamMemberRow, "sort_order" | "name">>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "en"),
  );
}

/** A database row → the shape the team page renders. */
export function memberFromRow(row: TeamMemberRow): TeamCard {
  const photoUrl = row.photo_path ? mediaUrl(row.photo_path) : "";
  // Only https links: the database checks this too, but a bad value must never become a link.
  const linkedin = row.linkedin?.startsWith("https://") ? row.linkedin : undefined;
  return {
    key: row.id,
    name: row.name,
    role: row.role,
    group: row.team_group,
    bio: row.bio ?? "",
    ...(linkedin && { linkedin }),
    ...(photoUrl && { photoUrl }),
  };
}

/**
 * People grouped in TEAM_GROUPS order, keeping their order within a group; empty groups left
 * out. `groupOf` reads a person's group (`m.group` on the page, `m.team_group` for rows).
 */
export function groupMembers<T>(
  members: T[],
  groupOf: (member: T) => TeamGroup,
): { group: TeamGroup; members: T[] }[] {
  return TEAM_GROUPS.map((group) => ({
    group,
    members: members.filter((m) => groupOf(m) === group),
  })).filter((g) => g.members.length > 0);
}
