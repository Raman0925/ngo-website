import { getSupabase } from "~/lib/supabase/client";
import type { JobRow } from "~/lib/supabase/database.types";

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
