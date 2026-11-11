import { site } from "~/content/site";

export type Frequency = "one-time" | "monthly";

/** Preset amounts per frequency. Impact labels for one-time come from impactLadder. */
export const PRESETS: Record<Frequency, number[]> = {
  "one-time": [500, 1000, 2000, 5000, 10000],
  monthly: [300, 500, 1000, 2000, 5000],
};

export const MIN_AMOUNT = 100;

/** Build a UPI deep link that opens any UPI app on mobile with the amount pre-filled. */
export function upiLink(amount: number, note: string): string {
  const params = new URLSearchParams({
    pa: site.bank.upiId,
    pn: site.bank.accountName,
    am: String(amount),
    cu: "INR",
    tn: note.slice(0, 50),
  });
  return `upi://pay?${params.toString()}`;
}
