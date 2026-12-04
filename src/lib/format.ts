const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("en-IN");
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export const formatINR = (amount: number): string => inr.format(amount);
export const formatNumber = (n: number): string => num.format(n);
export const formatDate = (iso: string): string => dateFmt.format(new Date(iso));
export const formatTime = (iso: string): string => timeFmt.format(new Date(iso));

const monthYearFmt = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** "YYYY-MM-DD" → "29 November 2026"; "YYYY-MM" (month only) → "November 2026". */
export function formatPartialDate(date: string): string {
  return /^\d{4}-\d{2}$/.test(date)
    ? monthYearFmt.format(new Date(`${date}-15`))
    : formatDate(date);
}

/** ISO date → "July 2027". */
export const formatMonthYear = (iso: string): string => monthYearFmt.format(new Date(iso));

/** 12500000 → "₹1.25 crore". Budgets this size read better in crore than as ₹1,25,00,000. */
export const formatCrore = (rupees: number): string =>
  `₹${Number((rupees / 1e7).toFixed(2))} crore`;

/** { min: 700, max: 1000 } → "700–1,000"; equal ends → "700". */
export const formatRange = ({ min, max }: { min: number; max: number }): string =>
  min === max ? formatNumber(min) : `${formatNumber(min)}–${formatNumber(max)}`;

const compactFmt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 2700 → "2.7K", 3000 → "3K", 150 → "150". */
export const formatCompact = (n: number): string => compactFmt.format(n);

/** Estimated reading time in minutes (200 wpm). */
export function readingTime(text: string): number {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}

export function percent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}
