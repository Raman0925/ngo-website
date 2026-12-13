import { requireSupabase } from "~/lib/supabase/client";
import type { JobInsert, JobRow } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

export async function listAllJobs(): Promise<JobRow[]> {
  const { data, error } = await requireSupabase()
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw friendlyError("load jobs", error);
  return data ?? [];
}

export async function saveJob(values: JobInsert, id?: string): Promise<JobRow> {
  const jobs = requireSupabase().from("jobs");
  const { data, error } = id
    ? await jobs.update(values).eq("id", id).select().single()
    : await jobs.insert(values).select().single();
  if (error) throw friendlyError("save the job", error);
  return data;
}

export async function deleteJob(id: string): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("jobs")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw friendlyError("delete the job", error);
  if (count === 0) throw new Error("Could not delete the job. Please reload and try again.");
}
