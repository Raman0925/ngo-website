/**
 * Date and time helpers for India Standard Time (Asia/Kolkata).
 *
 * Staff type a date and clock times as they appear in India; the database stores timestamptz.
 * India has a fixed offset of +05:30 all year (no daylight saving), so plain arithmetic is
 * enough and the result is the same whatever time zone the staff member's phone is set to.
 */

const IST_OFFSET_MINUTES = 5 * 60 + 30;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const pad = (n: number) => String(n).padStart(2, "0");

/** True for a real calendar date written as "YYYY-MM-DD" (rejects 2026-02-30). */
export function isValidDate(date: string): boolean {
  const match = DATE_PATTERN.exec(date);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

/** True for a 24-hour clock time written as "HH:MM" (00:00 to 23:59). */
export function isValidTime(time: string): boolean {
  return TIME_PATTERN.test(time);
}

/**
 * India date + time → ISO timestamp in UTC.
 * indiaToIso("2026-12-14", "07:00") → "2026-12-14T01:30:00.000Z"
 */
export function indiaToIso(date: string, time: string): string {
  if (!isValidDate(date) || !isValidTime(time)) {
    throw new RangeError(`Invalid India date/time: "${date}" "${time}"`);
  }
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const [hours, minutes] = time.split(":").map(Number) as [number, number];
  const utcMs = Date.UTC(year, month - 1, day, hours, minutes) - IST_OFFSET_MINUTES * MINUTE;
  return new Date(utcMs).toISOString();
}

/**
 * ISO timestamp (any offset) → the date and time it shows on a clock in India.
 * isoToIndia("2026-12-14T01:30:00Z") → { date: "2026-12-14", time: "07:00" }
 */
export function isoToIndia(iso: string): { date: string; time: string } {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) throw new RangeError(`Invalid timestamp: "${iso}"`);
  // Shift to India time, then read the parts as if it were UTC.
  const d = new Date(ms + IST_OFFSET_MINUTES * MINUTE);
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
  };
}

/** Add whole days to a "YYYY-MM-DD" date. addDays("2026-12-28", 7) → "2027-01-04" */
export function addDays(date: string, days: number): string {
  if (!isValidDate(date)) throw new RangeError(`Invalid date: "${date}"`);
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const d = new Date(Date.UTC(year, month - 1, day) + days * DAY);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** Short India time for lists, e.g. "5 Dec, 3:45 pm". */
export function formatIndiaDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** India date for lists, e.g. "31 Dec 2026". */
export function formatIndiaDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

/** Spreadsheet-friendly India time, e.g. "2026-12-05 15:45". */
export function formatIndiaForCsv(iso: string): string {
  const { date, time } = isoToIndia(iso);
  return `${date} ${time}`;
}
