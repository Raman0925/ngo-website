import { requireSupabase } from "~/lib/supabase/client";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

/**
 * Published team members (any order; the page sorts them). Filtered on `published` as well
 * as by row-level security, so signed-in staff don't see hidden people on the public page.
 * Throws the Supabase error.
 */
export async function listPublishedTeam(): Promise<TeamMemberRow[]> {
  const { data, error } = await requireSupabase()
    .from("team_members")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data ?? [];
}
