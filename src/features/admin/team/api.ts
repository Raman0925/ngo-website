import { requireSupabase } from "~/lib/supabase/client";
import type { TeamMemberInsert, TeamMemberRow } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

export async function listTeamMembers(): Promise<TeamMemberRow[]> {
  const { data, error } = await requireSupabase()
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw friendlyError("load the team", error);
  return data ?? [];
}

export async function saveTeamMember(
  values: TeamMemberInsert,
  id?: string,
): Promise<TeamMemberRow> {
  const members = requireSupabase().from("team_members");
  const { data, error } = id
    ? await members.update(values).eq("id", id).select().single()
    : await members.insert(values).select().single();
  if (error) throw friendlyError("save this person", error);
  return data;
}

export async function deleteTeamMember(id: string): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("team_members")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw friendlyError("delete this person", error);
  if (count === 0) throw new Error("Could not delete this person. Please reload and try again.");
}
