import { jobs as staticJobs } from "~/content/misc";
import type { JobRow, JobType } from "~/lib/supabase/database.types";

/** One opening as the careers page shows it, from the site content or the database. */
export interface CareerJob {
  /** Unique key (the slug for site content, the row id for database jobs). */
  slug: string;
  title: string;
  location: string;
  type: JobType;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Where to apply (https:// or mailto:). Null = the page's usual WhatsApp / email buttons. */
  applyUrl: string | null;
}

/** The roles written into the site, shown until staff publish jobs from /admin. */
export const STATIC_JOBS: CareerJob[] = staticJobs.map((job) => ({ ...job, applyUrl: null }));

/**
 * Only https:// and mailto: links become an Apply button. The database checks this too;
 * checking again here means a bad value can never become a javascript: link.
 */
export function safeApplyUrl(url: string | null): string | null {
  if (!url) return null;
  return /^(https:\/\/|mailto:)/i.test(url.trim()) ? url.trim() : null;
}

/** A database row → the shape the careers page renders. */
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
