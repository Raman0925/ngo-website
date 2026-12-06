import { requireSupabase } from "~/lib/supabase/client";
import type { TeamMemberInsert, TeamMemberRow } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

/** Everyone, shown or hidden, in display order. Throws a plain-words Error. */
export async function listTeamMembers(): Promise<TeamMemberRow[]> {
  const { data, error } = await requireSupabase()
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw friendlyError("load the team", error);
  return data ?? [];
}

/** Add a person (no id) or update an existing one. Returns the saved row. */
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

/** Delete a person for good. (Their photo is deleted separately.) */
export async function deleteTeamMember(id: string): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("team_members")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw friendlyError("delete this person", error);
  // Row-level security silently skips rows you may not delete.
  if (count === 0) throw new Error("Could not delete this person. Please reload and try again.");
}
