import type { Drive, Registration } from "~/lib/supabase/database.types";
import { formatIndiaForCsv, isoToIndia } from "./time";

/**
 * One CSV cell, escaped per RFC 4180: wrap in quotes when it holds a comma, quote or line
 * break, and double any quotes. Text starting with = + - @ (or a tab / carriage return) gets a
 * leading apostrophe so spreadsheet apps don't run it as a formula ("CSV injection").
 */
export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Rows of cells → CSV text with Windows line endings (what Excel expects). */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const attendedText = (attended: boolean | null) =>
  attended === true ? "Yes" : attended === false ? "No" : "";

/** The registrations for one drive as a CSV sheet (times in India time). */
export function registrationsCsv(registrations: Registration[]): string {
  return toCsv([
    ["Name", "Phone", "Area", "People", "Registered at (IST)", "Attended"],
    ...registrations.map((r) => [
      r.name,
      r.phone,
      r.area,
      r.party_size,
      formatIndiaForCsv(r.created_at),
      attendedText(r.attended),
    ]),
  ]);
}

/** "2026-12-14-tree-plantation-at-sector-10-registrations.csv" */
export function registrationsFileName(drive: Pick<Drive, "title" | "starts_at">): string {
  const slug = drive.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  const date = isoToIndia(drive.starts_at).date;
  return `${[date, slug, "registrations"].filter(Boolean).join("-")}.csv`;
}

/** Save CSV text as a file. The BOM lets Excel read Hindi names correctly. */
export function downloadCsv(fileName: string, csv: string): void {
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
