import { getSupabase } from "~/lib/supabase/client";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

export async function listPublishedTeam(): Promise<TeamMemberRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from("team_members").select("*").eq("published", true);
  if (error) throw error;
  return data ?? [];
}
