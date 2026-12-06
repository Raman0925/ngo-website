import { getSupabase } from "~/lib/supabase/client";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

/**
 * Published team members, in any order (the page sorts them with sortMembers). Filtered on
 * `published` as well as by row-level security, so signed-in staff don't see hidden people
 * on the public page. Returns [] when this build has no Supabase settings; throws the
 * Supabase error if the request fails.
 */
export async function listPublishedTeam(): Promise<TeamMemberRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from("team_members").select("*").eq("published", true);
  if (error) throw error;
  return data ?? [];
}
