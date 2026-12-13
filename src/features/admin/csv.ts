import type { Drive, Registration } from "~/lib/supabase/database.types";
import { formatIndiaForCsv, isoToIndia } from "./time";

export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const attendedText = (attended: boolean | null) =>
  attended === true ? "Yes" : attended === false ? "No" : "";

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
