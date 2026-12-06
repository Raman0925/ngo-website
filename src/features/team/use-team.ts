import { useEffect, useState } from "react";
import { getSupabase } from "~/lib/supabase/client";
import { listPublishedTeam } from "./api";
import { memberFromRow, sortMembers, STATIC_TEAM, type TeamCard } from "./members";

/**
 * The people to show on /about/team. Published database members replace the site's own
 * list once there is at least one; until then (loading, no backend, an error, or none
 * published) the site's list stays, so the prerendered page never flashes empty.
 */
export function useTeam(): TeamCard[] {
  const [dbTeam, setDbTeam] = useState<TeamCard[]>([]);

  useEffect(() => {
    if (!getSupabase()) return;
    let active = true;
    listPublishedTeam()
      .then((rows) => {
        if (active) setDbTeam(sortMembers(rows).map(memberFromRow));
      })
      .catch(() => {
        // Keep the site's own list; the page still works.
      });
    return () => {
      active = false;
    };
  }, []);

  return dbTeam.length > 0 ? dbTeam : STATIC_TEAM;
}
