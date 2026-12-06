import { z } from "zod";
import type { DriveActivity, DriveStatus } from "~/lib/supabase/database.types";

export const ACTIVITY_LABELS: Record<DriveActivity, string> = {
  plantation: "Sapling plantation",
  cleanup: "Clean-up drive",
  health_camp: "Health camp",
  road_safety: "Road safety",
  animal_care: "Animal care",
  other: "Community drive",
};

export const STATUS_LABELS: Record<DriveStatus, string> = {
  draft: "Draft",
  published: "Open",
  cancelled: "Cancelled",
  completed: "Completed",
};

const dayFmt = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});
const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** "Sun, 14 Dec · 7:00 am – 9:00 am" (India time). */
export function formatDriveWhen(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  return `${dayFmt.format(start)} · ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
}

/**
 * Indian mobile number → 10 digits, or null if it isn't one.
 * Accepts spaces, dashes, a leading 0 or +91 / 91.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Fields a visitor fills in to join a drive. Mirrors the database checks. */
export const registrationSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .refine((v) => normalizePhone(v) !== null, "Enter a 10-digit Indian mobile number"),
  area: z.string().trim().max(80, "Keep it under 80 characters"),
  partySize: z.coerce.number().int().min(1, "At least 1").max(10, "Up to 10 people"),
});
export type RegistrationValues = z.infer<typeof registrationSchema>;

/** Error codes raised by public.register_for_drive, mapped to friendly messages. */
export const REGISTRATION_ERRORS: Record<string, string> = {
  drive_not_open: "Registration for this drive has closed.",
  drive_full: "Sorry, this drive is full. Please pick another one.",
  try_later: "Lots of people are signing up right now. Please try again in a few minutes.",
  invalid_input: "Please check your details and try again.",
};

/** Turn a Supabase error into a message for the visitor. */
export function registrationErrorMessage(error: unknown): string {
  const message = error instanceof Object && "message" in error ? String(error.message) : "";
  const match = Object.entries(REGISTRATION_ERRORS).find(([code]) => message.includes(code));
  return match?.[1] ?? "Something went wrong. Please try again, or message us on WhatsApp.";
}
