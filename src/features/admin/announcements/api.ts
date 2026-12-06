import { requireSupabase } from "~/lib/supabase/client";
import type { Announcement, AnnouncementInsert } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

/** Data access for the Announcements tab. Errors come back as plain-words messages. */

/** Every announcement (live, draft and ended), newest first. */
export async function listAnnouncements(): Promise<Announcement[]> {
  const { data, error } = await requireSupabase()
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw friendlyError("load announcements", error);
  return data ?? [];
}

/** Create an announcement (no id) or update an existing one. Returns the saved row. */
export async function saveAnnouncement(
  values: AnnouncementInsert,
  id?: string,
): Promise<Announcement> {
  const table = requireSupabase().from("announcements");
  const { data, error } = id
    ? await table.update(values).eq("id", id).select().single()
    : await table.insert(values).select().single();
  if (error) throw friendlyError("save the announcement", error);
  return data;
}

/** Delete an announcement for good. */
export async function deleteAnnouncement(id: string): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("announcements")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw friendlyError("delete the announcement", error);
  // Row-level security silently skips rows you may not delete (or that are already gone).
  if (count === 0) {
    throw new Error("Could not delete the announcement. Please reload the page and try again.");
  }
}
