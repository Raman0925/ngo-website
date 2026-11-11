import type { Campaign } from "~/types";

/** Update `raised` and `donors` manually as donations come in. */
export const campaigns: Campaign[] = [
  {
    slug: "winter-warmth-2026",
    title: "Winter Warmth 2026",
    summary: "Blankets, warm clothes and hot meals for 2,000 families before the North Indian winter sets in.",
    image: "volunteersPacking",
    goal: 1500000,
    raised: 912000,
    donors: 418,
    deadline: "2026-12-31",
    program: "sahyog-relief",
    body: [
      "Every winter, night temperatures in Haryana drop close to freezing. For families living in kutcha houses or on construction sites, a single blanket can be the difference between a safe night and a dangerous one.",
      "₹750 provides a winter kit for one family: two heavy blankets, a child's sweater, socks and a cap. We distribute through our village volunteers so kits reach the families who need them most.",
    ],
  },
  {
    slug: "cycles-for-girls",
    title: "Cycles for Girls",
    summary: "Help 500 girls continue to secondary school by giving them a bicycle for the long journey.",
    image: "childrenGroup",
    goal: 2250000,
    raised: 1340000,
    donors: 602,
    deadline: "2027-03-31",
    program: "shiksha-education",
    body: [
      "The single biggest reason girls in our villages drop out after Class 8 is distance. The nearest secondary school is often 5–8 km away, and families worry about their daughters walking that far.",
      "₹4,500 buys a sturdy bicycle, a lock and a helmet for one girl. Every cycle is registered to the girl herself, and we track her attendance for two years.",
    ],
  },
  {
    slug: "one-lakh-trees",
    title: "One Lakh Trees",
    summary: "Plant and care for 1,00,000 native trees across 50 villages by the 2027 monsoon.",
    image: "trowel",
    goal: 3000000,
    raised: 1785000,
    donors: 1210,
    deadline: "2027-07-31",
    program: "harit-environment",
    body: [
      "₹300 plants one native sapling and pays for three years of watering, fencing and care — because a tree that dies in its first summer helps no one.",
      "Every donor receives the GPS location and a photo of their tree after one year.",
    ],
  },
];

export function getCampaign(slug: string): Campaign | undefined {
  return campaigns.find((c) => c.slug === slug);
}
