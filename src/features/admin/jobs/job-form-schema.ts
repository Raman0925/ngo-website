import { z } from "zod";
import type { JobInsert, JobRow, JobType } from "~/lib/supabase/database.types";

export const JOB_TYPES: JobType[] = [
  "Full-time",
  "Part-time",
  "Volunteer",
  "Fellowship",
  "Internship",
];

export const MAX_LIST_ITEMS = 15;
export const MAX_LINE_LENGTH = 200;

/** Textarea text → one trimmed item per line, blank lines dropped. */
export function linesToList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** A textarea with one item per line, checked line by line so errors say which line is wrong. */
const listOfLines = z
  .string()
  .superRefine((text, ctx) => {
    const lines = linesToList(text);
    if (lines.length > MAX_LIST_ITEMS) {
      ctx.addIssue({
        code: "custom",
        message: `Up to ${MAX_LIST_ITEMS} lines (you have ${lines.length})`,
      });
    }
    const tooLong = lines.findIndex((line) => line.length > MAX_LINE_LENGTH);
    if (tooLong !== -1) {
      ctx.addIssue({
        code: "custom",
        message: `Line ${tooLong + 1} is too long. Keep each line under ${MAX_LINE_LENGTH} characters`,
      });
    }
  })
  .transform(linesToList);

/** https:// web address or mailto: email link. The database allows nothing else. */
export function isApplyLink(value: string): boolean {
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value)) return true;
  try {
    return value.startsWith("https://") && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const applyUrl = z
  .string()
  .trim()
  .max(500, "Keep the link under 500 characters")
  .refine(
    (v) => v === "" || isApplyLink(v),
    "Paste a link that starts with https:// or an email link like mailto:jobs@example.org",
  )
  .transform((v) => v || null);

/**
 * The job form. Inputs are what the browser gives (strings and a checkbox); the parsed output
 * is ready for the database. Limits mirror the checks on public.jobs.
 */
export const jobFormSchema = z.object({
  title: z.string().trim().min(3, "At least 3 characters").max(120, "Up to 120 characters"),
  location: z
    .string()
    .trim()
    .min(2, "Where is the job? e.g. “Rohtak” or “Remote”")
    .max(80, "Up to 80 characters"),
  type: z.enum(JOB_TYPES as [JobType, ...JobType[]], { message: "Pick a job type" }),
  summary: z
    .string()
    .trim()
    .min(10, "Write a sentence or two (at least 10 characters)")
    .max(400, "Up to 400 characters"),
  responsibilities: listOfLines,
  requirements: listOfLines,
  applyUrl,
  published: z.boolean(),
});

/** What the form fields hold. */
export type JobFormInput = z.input<typeof jobFormSchema>;
/** What the form produces after validation. */
export type JobFormData = z.output<typeof jobFormSchema>;

/** A blank form for a new job. Starts hidden, like the database default. */
export function emptyJobForm(): JobFormInput {
  return {
    title: "",
    location: "",
    type: "Full-time",
    summary: "",
    responsibilities: "",
    requirements: "",
    applyUrl: "",
    published: false,
  };
}

/** An existing job → form fields. */
export function jobToForm(job: JobRow): JobFormInput {
  return {
    title: job.title,
    location: job.location,
    type: job.type,
    summary: job.summary,
    responsibilities: (job.responsibilities ?? []).join("\n"),
    requirements: (job.requirements ?? []).join("\n"),
    applyUrl: job.apply_url ?? "",
    published: job.published,
  };
}

/** Validated form data → the row to insert or update. */
export function formToJob(data: JobFormData): JobInsert {
  return {
    title: data.title,
    location: data.location,
    type: data.type,
    summary: data.summary,
    responsibilities: data.responsibilities,
    requirements: data.requirements,
    apply_url: data.applyUrl,
    published: data.published,
  };
}
