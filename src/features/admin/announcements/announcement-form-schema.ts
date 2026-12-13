import { z } from "zod";
import type { Announcement, AnnouncementInsert } from "~/lib/supabase/database.types";
import { indiaToIso, isoToIndia, isValidDate } from "../time";

export function isAllowedLink(value: string): boolean {
  if (/^\/[^/\\\s]\S*$/.test(value)) return true;
  try {
    return value.startsWith("https://") && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export const indiaToday = (now: Date = new Date()) => isoToIndia(now.toISOString()).date;

export function endOfIndiaDay(date: string): string {
  const lastMinute = Date.parse(indiaToIso(date, "23:59"));
  return new Date(lastMinute + 59_999).toISOString();
}

const LINK_HINT = "Use a page on this site like /events, or a full link starting with https://";

export const announcementFormSchema = z
  .object({
    title: z.string().trim().min(3, "At least 3 characters").max(120, "Up to 120 characters"),
    message: z.string().trim().min(3, "At least 3 characters").max(600, "Up to 600 characters"),
    linkUrl: z
      .string()
      .trim()
      .max(500, "Up to 500 characters")
      .refine((v) => v === "" || isAllowedLink(v), LINK_HINT),
    linkLabel: z
      .string()
      .trim()
      .refine((v) => v === "" || v.length >= 2, "At least 2 characters")
      .refine((v) => v.length <= 40, "Up to 40 characters"),
    showUntil: z
      .string()
      .refine((v) => v === "" || isValidDate(v), "Pick a date, or leave it empty")
      .refine(
        (v) => v === "" || !isValidDate(v) || v >= indiaToday(),
        "Pick today or a later date, or leave it empty",
      ),
    published: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.linkUrl && !v.linkLabel) {
      ctx.addIssue({ code: "custom", path: ["linkLabel"], message: "Add the text for the button" });
    }
    if (v.linkLabel && !v.linkUrl) {
      ctx.addIssue({ code: "custom", path: ["linkUrl"], message: "Add where the button goes" });
    }
  });

export type AnnouncementFormInput = z.input<typeof announcementFormSchema>;
export type AnnouncementFormData = z.output<typeof announcementFormSchema>;

export function emptyAnnouncementForm(): AnnouncementFormInput {
  return { title: "", message: "", linkUrl: "", linkLabel: "", showUntil: "", published: false };
}

export function announcementToForm(a: Announcement): AnnouncementFormInput {
  return {
    title: a.title,
    message: a.message,
    linkUrl: a.link_url ?? "",
    linkLabel: a.link_label ?? "",
    showUntil: a.ends_at ? isoToIndia(a.ends_at).date : "",
    published: a.published,
  };
}

export function formToAnnouncement(data: AnnouncementFormData): AnnouncementInsert {
  return {
    title: data.title,
    message: data.message,
    link_url: data.linkUrl || null,
    link_label: data.linkLabel || null,
    ends_at: data.showUntil ? endOfIndiaDay(data.showUntil) : null,
    published: data.published,
  };
}
