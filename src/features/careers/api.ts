import { requireSupabase } from "~/lib/supabase/client";
import type { JobRow } from "~/lib/supabase/database.types";

/**
 * Published jobs, newest first. Filtered on `published` as well as by row-level security,
 * so signed-in staff don't see drafts on the public page. Throws the Supabase error.
 */
export async function listPublishedJobs(): Promise<JobRow[]> {
  const { data, error } = await requireSupabase()
    .from("jobs")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
