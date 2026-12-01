import type { Project } from "~/types";

/**
 * The project featured on the home page. Facts come from the Haribhoomi report of 30 Nov 2026
 * (see press.ts). Update `status` as phases are completed.
 */
export const flagshipProject: Project = {
  slug: "oxygen-hub-biodiversity",
  name: "Oxygen Hub Biodiversity",
  status: "Work underway",
  summary:
    "We are developing a green zone of about 25,000 trees, planted in phases. Our members are funding it together, pooling their own resources.",
  outcome:
    "Once the trees mature in three to four years, the hub is expected to absorb about 500 tonnes of carbon dioxide a year and noticeably improve the air around it.",
  budget: 12_500_000,
  trees: 25_000,
  phaseOneBy: "2027-07-31",
  co2TonnesPerYear: 500,
  clipping: "haribhoomi-2026-11-30-oxygen-hub-biodiversity",
};
