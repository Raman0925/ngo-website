import { useEffect, useState } from "react";
import { getSupabase } from "~/lib/supabase/client";
import { listPublishedJobs } from "./api";
import { jobFromRow, STATIC_JOBS, type CareerJob } from "./jobs";

/**
 * The jobs to show on /careers. Published database jobs replace the site's own list once
 * there is at least one; until then (loading, no backend, an error, or none published)
 * the site's list stays, so the prerendered page never flashes empty.
 */
export function useCareersJobs(): CareerJob[] {
  const [dbJobs, setDbJobs] = useState<CareerJob[]>([]);

  useEffect(() => {
    if (!getSupabase()) return;
    let active = true;
    listPublishedJobs()
      .then((rows) => {
        if (active) setDbJobs(rows.map(jobFromRow));
      })
      .catch(() => {
        // Keep the site's own list; the page still works.
      });
    return () => {
      active = false;
    };
  }, []);

  return dbJobs.length > 0 ? dbJobs : STATIC_JOBS;
}
