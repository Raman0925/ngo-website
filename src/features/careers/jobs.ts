import { jobs as staticJobs } from "~/content/misc";
import type { JobRow, JobType } from "~/lib/supabase/database.types";

export interface CareerJob {
  slug: string;
  title: string;
  location: string;
  type: JobType;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  applyUrl: string | null;
}

export const STATIC_JOBS: CareerJob[] = staticJobs.map((job) => ({ ...job, applyUrl: null }));

export function safeApplyUrl(url: string | null): string | null {
  if (!url) return null;
  return /^(https:\/\/|mailto:)/i.test(url.trim()) ? url.trim() : null;
}

export function jobFromRow(row: JobRow): CareerJob {
  return {
    slug: row.id,
    title: row.title,
    location: row.location,
    type: row.type,
    summary: row.summary,
    responsibilities: row.responsibilities ?? [],
    requirements: row.requirements ?? [],
    applyUrl: safeApplyUrl(row.apply_url),
  };
}
