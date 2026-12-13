import { site } from "~/content/site";

export type Frequency = "one-time" | "monthly";

export const PRESETS: Record<Frequency, number[]> = {
  "one-time": [500, 1000, 2000, 5000, 10000],
  monthly: [300, 500, 1000, 2000, 5000],
};

export const MIN_AMOUNT = 1;

export function upiLink(amount: number, note: string): string {
  const params: Record<string, string> = {
    pa: site.bank.upiId,
    pn: site.bank.upiPayeeName,
    am: String(amount),
    cu: "INR",
    tn: note.slice(0, 50),
  };
  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value).replaceAll("%40", "@")}`)
    .join("&");
  return `upi://pay?${query}`;
}
