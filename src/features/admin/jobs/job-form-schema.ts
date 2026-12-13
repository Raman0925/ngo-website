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

export function linesToList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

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

export type JobFormInput = z.input<typeof jobFormSchema>;
export type JobFormData = z.output<typeof jobFormSchema>;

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
