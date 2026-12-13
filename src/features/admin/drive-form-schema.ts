import { z } from "zod";
import type { Drive, DriveActivity, DriveInsert, DriveStatus } from "~/lib/supabase/database.types";
import { ACTIVITY_LABELS, STATUS_LABELS } from "~/features/drives/shared";
import { addDays, indiaToIso, isoToIndia, isValidDate, isValidTime } from "./time";

const activities = Object.keys(ACTIVITY_LABELS) as [DriveActivity, ...DriveActivity[]];
const statuses = Object.keys(STATUS_LABELS) as [DriveStatus, ...DriveStatus[]];
const MAX_RESULT = 1_000_000;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((v) => v || null);

const optionalWholeNumber = (min: number, max: number, rangeMessage: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+$/.test(v), "Enter a whole number")
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((n) => n === null || (n >= min && n <= max), rangeMessage);

const mapsUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || isHttpsUrl(v), "Paste a link that starts with https://")
  .transform((v) => v || null);

function isHttpsUrl(value: string): boolean {
  try {
    return value.startsWith("https://") && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export const driveFormSchema = z
  .object({
    title: z.string().trim().min(3, "At least 3 characters").max(120, "Up to 120 characters"),
    activity: z.enum(activities, { message: "Pick an activity" }),
    date: z.string().refine(isValidDate, "Pick a date"),
    startTime: z.string().refine(isValidTime, "Pick a start time"),
    endTime: z.string().refine(isValidTime, "Pick an end time"),
    place: z.string().trim().min(2, "Where is the drive?").max(120, "Up to 120 characters"),
    address: optionalText(300),
    mapsUrl,
    meetingPoint: optionalText(200),
    whatToBring: optionalText(300),
    description: optionalText(2000),
    capacity: optionalWholeNumber(1, 1000, "Between 1 and 1000 (or leave empty for no limit)"),
    status: z.enum(statuses, { message: "Pick a status" }),
    attendedCount: optionalWholeNumber(0, MAX_RESULT, "Enter a number from 0 to 1,000,000"),
    saplingsPlanted: optionalWholeNumber(0, MAX_RESULT, "Enter a number from 0 to 1,000,000"),
    resultSummary: optionalText(2000),
  })
  .refine((v) => !isValidTime(v.startTime) || !isValidTime(v.endTime) || v.endTime > v.startTime, {
    path: ["endTime"],
    message: "End time must be after the start time",
  });

export type DriveFormInput = z.input<typeof driveFormSchema>;
export type DriveFormData = z.output<typeof driveFormSchema>;

export function emptyDriveForm(): DriveFormInput {
  return {
    title: "",
    activity: "plantation",
    date: "",
    startTime: "07:00",
    endTime: "09:00",
    place: "",
    address: "",
    mapsUrl: "",
    meetingPoint: "",
    whatToBring: "",
    description: "",
    capacity: "",
    status: "draft",
    attendedCount: "",
    saplingsPlanted: "",
    resultSummary: "",
  };
}

const text = (v: string | null) => v ?? "";
const num = (v: number | null) => (v === null ? "" : String(v));

export function driveToForm(drive: Drive): DriveFormInput {
  const start = isoToIndia(drive.starts_at);
  const end = isoToIndia(drive.ends_at);
  return {
    title: drive.title,
    activity: drive.activity,
    date: start.date,
    startTime: start.time,
    endTime: end.time,
    place: drive.place,
    address: text(drive.address),
    mapsUrl: text(drive.maps_url),
    meetingPoint: text(drive.meeting_point),
    whatToBring: text(drive.what_to_bring),
    description: text(drive.description),
    capacity: num(drive.capacity),
    status: drive.status,
    attendedCount: num(drive.attended_count),
    saplingsPlanted: num(drive.saplings_planted),
    resultSummary: text(drive.result_summary),
  };
}

export function duplicateDriveForm(drive: Drive): DriveFormInput {
  const form = driveToForm(drive);
  return {
    ...form,
    date: addDays(form.date, 7),
    status: "draft",
    attendedCount: "",
    saplingsPlanted: "",
    resultSummary: "",
  };
}

export function formToDrive(data: DriveFormData): DriveInsert {
  return {
    title: data.title,
    activity: data.activity,
    starts_at: indiaToIso(data.date, data.startTime),
    ends_at: indiaToIso(data.date, data.endTime),
    place: data.place,
    address: data.address,
    maps_url: data.mapsUrl,
    meeting_point: data.meetingPoint,
    what_to_bring: data.whatToBring,
    description: data.description,
    capacity: data.capacity,
    status: data.status,
    attended_count: data.attendedCount,
    saplings_planted: data.saplingsPlanted,
    result_summary: data.resultSummary,
  };
}
