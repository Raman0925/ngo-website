import { useQuery } from "@tanstack/react-query";
import { jobFromRow, STATIC_JOBS, type CareerJob } from "./jobs";
import { publishedJobsQuery } from "./queries";
import type { JobRow } from "~/lib/supabase/database.types";

// Stable reference, so select only reruns when the rows change.
const toCareerJobs = (rows: JobRow[]) => rows.map(jobFromRow);

/**
 * The jobs to show on /careers. Published database jobs replace the site's own list once
 * there is at least one; until then (loading, no backend, an error, or none published)
 * the site's list stays, so the prerendered page never flashes empty.
 */
export function useCareersJobs(): CareerJob[] {
  const { data: dbJobs = [] } = useQuery({
    ...publishedJobsQuery,
    select: toCareerJobs,
  });
  return dbJobs.length > 0 ? dbJobs : STATIC_JOBS;
}
