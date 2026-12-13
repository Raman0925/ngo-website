const IST_OFFSET_MINUTES = 5 * 60 + 30;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const pad = (n: number) => String(n).padStart(2, "0");

export function isValidDate(date: string): boolean {
  const match = DATE_PATTERN.exec(date);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function isValidTime(time: string): boolean {
  return TIME_PATTERN.test(time);
}

export function indiaToIso(date: string, time: string): string {
  if (!isValidDate(date) || !isValidTime(time)) {
    throw new RangeError(`Invalid India date/time: "${date}" "${time}"`);
  }
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const [hours, minutes] = time.split(":").map(Number) as [number, number];
  const utcMs = Date.UTC(year, month - 1, day, hours, minutes) - IST_OFFSET_MINUTES * MINUTE;
  return new Date(utcMs).toISOString();
}

export function isoToIndia(iso: string): { date: string; time: string } {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) throw new RangeError(`Invalid timestamp: "${iso}"`);
  const d = new Date(ms + IST_OFFSET_MINUTES * MINUTE);
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
  };
}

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

export function formatIndiaDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatIndiaDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function formatIndiaForCsv(iso: string): string {
  const { date, time } = isoToIndia(iso);
  return `${date} ${time}`;
}
