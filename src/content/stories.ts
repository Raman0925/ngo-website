import type { Story } from "~/types";

/**
 * Beneficiary stories. Names are changed and placeholder photos are used.
 * Only publish real stories with written, informed consent (from a parent/guardian for minors).
 */
export const stories: Story[] = [
  {
    slug: "pooja-first-in-her-family-to-finish-school",
    title: "Pooja, the first in her family to finish school",
    name: "Pooja (name changed)",
    location: "Rohtak district",
    program: "shiksha-education",
    excerpt:
      "At 13, Pooja was about to drop out to look after her siblings. Today she is in Class 12 and wants to become a teacher.",
    image: "boyWriting",
    date: "2026-09-18",
    quote: "Didi at the Kendra never let me give up. Now I want to be that didi for someone else.",
    body: [
      "Pooja's mother works on other people's fields from sunrise to sunset. When her youngest brother was born, the family decided that Pooja, then in Class 7, would stay home to look after him.",
      "Our Shiksha Kendra facilitator, Sunita, noticed she had stopped coming. She visited the family three times, and on the third visit brought along two mothers whose daughters had gone on to college.",
      "The family agreed to let Pooja attend evening classes at the Kendra while her grandmother looked after the baby. Within a year she had caught up on maths and was topping her class.",
      "When she moved to secondary school, a Sahas bicycle made the 6 km journey possible. Pooja is now in Class 12, tutors younger children at the same Kendra, and wants to study for a B.Ed.",
    ],
  },
  {
    slug: "kamla-devi-tailoring-business",
    title: "Kamla Devi's tailoring unit now employs six women",
    name: "Kamla Devi",
    location: "Rohtak district",
    program: "sakhi-women-empowerment",
    excerpt:
      "A ₹15,000 loan from her self-help group turned Kamla Devi's single sewing machine into a small business.",
    image: "tailoring",
    date: "2026-07-02",
    quote: "For the first time, I decide how the money in my house is spent.",
    body: [
      "Kamla Devi joined the Durga Sakhi self-help group in 2021, saving ₹100 a month. She had always stitched clothes for her family but had never thought of it as work.",
      "After the Sakhi three-month tailoring course, she took a ₹15,000 loan from her SHG to buy a second machine. Her first big order was 200 school uniforms for the village school.",
      "Today her unit employs six women from her village, and she has repaid her loan in full. She now trains new members of her SHG every Saturday.",
    ],
  },
  {
    slug: "a-village-that-saved-its-pond",
    title: "How Sarsana village brought its pond back to life",
    name: "Sarsana Gram Panchayat",
    location: "Rohtak district",
    program: "harit-environment",
    excerpt:
      "A silted-up, garbage-filled pond is once again holding rainwater — and the borewells around it are rising.",
    image: "seedlings",
    date: "2026-05-21",
    quote: "Our grandparents drank from this pond. Now our grandchildren will see it full again.",
    body: [
      "For a decade the village pond in Sarsana had been a dumping ground. Groundwater in nearby borewells had dropped to over 120 feet.",
      "Our Harit team worked with the panchayat and 300 volunteers to desilt the pond, build an inlet channel and plant 1,200 native trees around it.",
      "After one monsoon, the pond held water through the summer for the first time in years, and farmers report borewell levels rising by several feet.",
    ],
  },
  {
    slug: "baby-aarav-healthy-again",
    title: "Baby Aarav is healthy again",
    name: "Aarav (name changed)",
    location: "Rohtak district",
    program: "swasthya-health-nutrition",
    excerpt:
      "Identified as severely malnourished at a Swasthya camp, Aarav reached a healthy weight in five months.",
    image: "toddlerPlay",
    date: "2026-03-10",
    quote: "The Sakhi came to our home every week. She treated my son like her own.",
    body: [
      "At 14 months, Aarav weighed just 6.2 kg. His mother, Rekha, brought him to a Swasthya health camp because he had a fever that would not go away.",
      "Our doctor found he was severely underweight and referred him to the district Nutrition Rehabilitation Centre. After discharge, our Swasthya Sakhi visited every week with a take-home nutrition kit and helped Rekha plan meals with local foods.",
      "Five months later, Aarav was at a healthy weight. Rekha now speaks at village meetings about child nutrition.",
    ],
  },
];

export function getStory(slug: string): Story | undefined {
  return stories.find((s) => s.slug === slug);
}
