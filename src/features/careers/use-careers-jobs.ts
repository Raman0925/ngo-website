import { useQuery } from "@tanstack/react-query";
import { jobFromRow, STATIC_JOBS, type CareerJob } from "./jobs";
import { publishedJobsQuery } from "./queries";
import type { JobRow } from "~/lib/supabase/database.types";

const toCareerJobs = (rows: JobRow[]) => rows.map(jobFromRow);

export function useCareersJobs(): CareerJob[] {
  const { data: dbJobs = [] } = useQuery({
    ...publishedJobsQuery,
    select: toCareerJobs,
  });
  return dbJobs.length > 0 ? dbJobs : STATIC_JOBS;
}
