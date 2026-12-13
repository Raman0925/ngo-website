import { team as staticTeam } from "~/content/team";
import type { TeamGroup, TeamMemberRow } from "~/lib/supabase/database.types";
import { mediaUrl } from "~/lib/supabase/media";

export const TEAM_GROUPS: TeamGroup[] = [
  "Founders",
  "Leadership",
  "Board of Trustees",
  "Advisors",
  "Volunteers",
];

export interface TeamCard {
  key: string;
  name: string;
  role: string;
  group: TeamGroup;
  bio: string;
  linkedin?: string;
  photoUrl?: string;
}

export const STATIC_TEAM: TeamCard[] = staticTeam.map((m) => ({ ...m, key: m.name }));

export function sortMembers<T extends Pick<TeamMemberRow, "sort_order" | "name">>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "en"),
  );
}

export function memberFromRow(row: TeamMemberRow): TeamCard {
  const photoUrl = row.photo_path ? mediaUrl(row.photo_path) : "";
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

export function groupMembers<T>(
  members: T[],
  groupOf: (member: T) => TeamGroup,
): { group: TeamGroup; members: T[] }[] {
  return TEAM_GROUPS.map((group) => ({
    group,
    members: members.filter((m) => groupOf(m) === group),
  })).filter((g) => g.members.length > 0);
}
