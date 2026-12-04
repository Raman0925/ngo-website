import { SHOW_STAGING_CONTENT } from "../lib/env";
import type { Project } from "~/types";

/**
 * Projects with their own page at /projects/<slug>.
 *
 * Facts come from the Haribhoomi report of 30 Nov 2026 (see press.ts) and from the Sahas team.
 * Only state what we know; say "expected" for anything that hasn't happened yet.
 *
 * To post a status update:
 * 1. Add an entry to the TOP of `updates` (date as "YYYY-MM-DD", or "YYYY-MM" if only the month is known).
 * 2. Update `planted` (count and the date it was counted).
 * 3. If a milestone is finished, set its status to "done" and the next one to "current".
 */
const oxygenHub: Project = {
  // Staging only until the team approves it for the live site.
  stagingOnly: true,
  slug: "oxygen-hub-biodiversity",
  name: "Oxygen Hub Biodiversity",
  nav: {
    label: "Oxygen Hub project",
    description: "Our 2-acre forest near IIM Rohtak, with progress updates",
  },
  status: "Planting under way",
  summary:
    "A dense forest of about 25,000 trees on 2 acres, planted in phases. Our members are pooling their own resources to build it, and your support helps it grow.",
  seo: {
    title: "Oxygen Hub: 2-acre forest near IIM Rohtak",
    description:
      "Sahas Welfare Society is planting about 25,000 trees on 2 acres near IIM Rohtak. Follow the progress, read the news report and see how you can help.",
  },
  program: "green-drives",
  intro:
    "Two acres. About 25,000 trees. One dense, living forest that will help clean the air and give wildlife a home.",
  outcome:
    "Over the next three to four years, as the trees grow, the Oxygen Hub is expected to noticeably improve the air around it.",
  budget: 12_000_000,
  trees: 25_000,
  areaAcres: 2,
  phaseOneBy: "2027-07-31",
  co2TonnesPerYear: { min: 700, max: 1_000 },
  clipping: "haribhoomi-2026-11-30-oxygen-hub-biodiversity",
  planted: { count: 200, atLeast: true, asOf: "2026-11-29" },
  location: {
    label: "Near IIM Rohtak",
    address:
      "Near IIM Rohtak (Management City, NH-10 Southern Bypass, Sunaria, Rohtak, Haryana 124010). Message us for the exact spot.",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=IIM+Rohtak+Sunaria+Rohtak+Haryana",
  },
  idea: [
    "Most plantations space trees far apart. The Oxygen Hub does the opposite. We are planting about 25,000 trees on two acres — roughly three to every square metre. They go in layers, from tall trees down to smaller ones, the way a natural forest grows.",
    "Planted this close, the saplings compete for light and grow upwards quickly. Their roots bind the soil and their fallen leaves enrich it. For the first two to three years they need regular watering and weeding; after that, the forest can largely look after itself.",
  ],
  benefits: [
    {
      icon: "air",
      title: "Cleaner air",
      text: "Once grown, the forest is expected to absorb carbon dioxide year after year and help clean the air around it.",
    },
    {
      icon: "shade",
      title: "Shade in the summer heat",
      text: "Once the canopy closes, it will shade the ground and keep the site cooler in summer.",
    },
    {
      icon: "wildlife",
      title: "A home for wildlife",
      text: "As the trees grow, their fruit and flowers will draw birds as well as bees, butterflies and other pollinators.",
    },
    {
      icon: "soil",
      title: "Healthier soil",
      text: "Over time, roots and fallen leaves will build soil that holds rainwater instead of letting it run off.",
    },
  ],
  plantGroups: [
    {
      icon: "tall",
      name: "Tall, long-lived trees",
      examples: ["Banyan (Bargad)", "Neem"],
      text: "The backbone of the forest: hardy native trees that live for generations and give deep shade.",
    },
    {
      icon: "fruit",
      name: "Fruit trees",
      examples: [],
      text: "Plenty of fruit trees, which in time will feed birds and other wildlife.",
    },
    {
      icon: "other",
      name: "Other trees",
      examples: [],
      text: "More kinds of trees grow alongside them, so the forest fills out at every level.",
    },
  ],
  milestones: [
    {
      label: "Soil prepared",
      when: "Done before planting began",
      detail: "The soil was prepared for dense planting.",
      status: "done",
    },
    {
      label: "First saplings planted",
      when: "Weekend of 28–29 November 2026",
      detail: "More than 200 saplings were planted at the site.",
      status: "done",
    },
    {
      label: "Phase 1 planting",
      when: "Target: July 2027",
      detail: "Planting continues across the two acres as we work through the first phase.",
      status: "current",
    },
    {
      label: "Watering and care",
      when: "For two to three years after planting",
      detail: "Regular watering and weeding until the young forest can look after itself.",
      status: "current",
    },
    {
      label: "A mature forest",
      when: "In the next three to four years",
      detail:
        "Once the trees are fully grown, the forest is expected to absorb 700 to 1,000 tonnes of CO₂ a year.",
      status: "upcoming",
    },
  ],
  updates: [
    {
      date: "2026-11",
      title: "More than 200 saplings planted",
      body: "With the soil prepared, more than 200 saplings were planted at the site on the weekend of 28–29 November. Haribhoomi reported on the plantation programme held there.",
      clipping: "haribhoomi-2026-11-30-oxygen-hub-biodiversity",
    },
  ],
  faqs: [
    {
      question: "Why plant so many trees on just two acres?",
      answer:
        "Because dense planting builds a forest faster. Saplings planted close together, in layers, compete for light and shoot up, and their canopy soon shades out weeds and keeps the soil moist. After two to three years of watering and weeding, the forest needs little help.",
    },
    {
      question: "When will the forest be ready?",
      answer:
        "The first phase of planting is due to finish by July 2027. The trees are expected to be fully grown in three to four years, when the Oxygen Hub is expected to absorb 700 to 1,000 tonnes of carbon dioxide a year.",
    },
    {
      question: "How is the project funded?",
      answer:
        "The project has a budget of ₹1.2 crore. Our members are funding it by pooling their own resources. Donations help us plant the trees and look after them while they are young.",
    },
    {
      question: "Can I help at the site?",
      answer:
        "Yes, and we'd love to have you. Message us on WhatsApp and we'll tell you when you can join the planting or watering.",
    },
  ],
};

/** Projects on this site (staging-only ones are left out of the live site). */
export const projects: Project[] = [...(SHOW_STAGING_CONTENT ? [oxygenHub] : [])];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** The project featured on the home page: the first one on this site, if any. */
export const flagshipProject: Project | undefined = projects[0];
