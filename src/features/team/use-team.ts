import { useQuery } from "@tanstack/react-query";
import { memberFromRow, sortMembers, STATIC_TEAM, type TeamCard } from "./members";
import { publishedTeamQuery } from "./queries";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

// Stable reference, so select only reruns when the rows change.
const toCards = (rows: TeamMemberRow[]) => sortMembers(rows).map(memberFromRow);

/**
 * The people to show on /about/team. Published database members replace the site's own
 * list once there is at least one; until then (loading, no backend, an error, or none
 * published) the site's list stays, so the prerendered page never flashes empty.
 */
export function useTeam(): TeamCard[] {
  const { data: dbTeam = [] } = useQuery({
    ...publishedTeamQuery,
    select: toCards,
  });
  return dbTeam.length > 0 ? dbTeam : STATIC_TEAM;
}
