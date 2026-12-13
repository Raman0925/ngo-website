import type { Campaign } from "~/types";

export const campaigns: Campaign[] = [];

export function getCampaign(slug: string): Campaign | undefined {
  return campaigns.find((c) => c.slug === slug);
}
