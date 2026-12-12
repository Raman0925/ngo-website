import type { Campaign } from "~/types";

/** Update `raised` and `donors` manually as donations come in. */
export const campaigns: Campaign[] = [];

export function getCampaign(slug: string): Campaign | undefined {
  return campaigns.find((c) => c.slug === slug);
}
