import { useQuery } from "@tanstack/react-query";
import { memberFromRow, sortMembers, STATIC_TEAM, type TeamCard } from "./members";
import { publishedTeamQuery } from "./queries";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

const toCards = (rows: TeamMemberRow[]) => sortMembers(rows).map(memberFromRow);

export function useTeam(): TeamCard[] {
  const { data: dbTeam = [] } = useQuery({
    ...publishedTeamQuery,
    select: toCards,
  });
  return dbTeam.length > 0 ? dbTeam : STATIC_TEAM;
}
