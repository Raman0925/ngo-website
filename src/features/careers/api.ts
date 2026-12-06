import { getSupabase } from "~/lib/supabase/client";
import type { JobRow } from "~/lib/supabase/database.types";

/**
 * Published jobs, newest first. Filtered on `published` as well as by row-level security,
 * so signed-in staff don't see drafts on the public page. Returns [] when this build has no
 * Supabase settings; throws the Supabase error if the request fails.
 */
export async function listPublishedJobs(): Promise<JobRow[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
