import { SHOW_STAGING_CONTENT } from "../lib/env";
import type { LocalImage, PressClipping } from "~/types";

/**
 * Newspaper coverage of Sahas Welfare Society's work, newest first.
 * Clipping images are optimised WebP files in /public/media/press — see CONTENT_GUIDE.md
 * ("Adding newspaper clippings") for how to add a new one.
 */

const INSTAGRAM = "https://www.instagram.com/sahas_welfare_society";
const post = (shortcode: string) => `${INSTAGRAM}/p/${shortcode}/`;

/**
 * Build a LocalImage for a clipping. `sizes` = [width, height] of each variant, smallest first.
 * Marked side-effect free so production builds can drop calls for staging-only clippings.
 */
const clip = /* @__NO_SIDE_EFFECTS__ */ (
  slug: string,
  sizes: readonly (readonly [number, number])[],
): LocalImage => {
  const largest = sizes[sizes.length - 1];
  if (!largest) throw new Error(`Clipping "${slug}" needs at least one image size`);
  return {
    base: `/media/press/${slug}`,
    widths: sizes.map(([w]) => w),
    width: largest[0],
    height: largest[1],
  };
};

/** Staging only: shown on the staging site, left out of the live site (see src/lib/env.ts). */
const stagingClippings: PressClipping[] = [
  {
    slug: "haribhoomi-2026-11-30-oxygen-hub-biodiversity",
    // Goes live together with the Oxygen Hub project (see projects.ts).
    stagingOnly: true,
    outlet: "Haribhoomi",
    date: "2026-11-30",
    headline: "सवा करोड़ की लागत से 'ऑक्सीजन हब बायोडायवर्सिटी' का निर्माण कार्य जारी",
    title: "Work under way on the ₹1.25 crore 'Oxygen Hub Biodiversity' project",
    summary:
      "Sahas is developing an Oxygen Hub of about 25,000 trees in phases, with the first phase due by July 2027. Members held a special plantation drive at the project site.",
    topic: "Environment",
    image: clip("haribhoomi-2026-11-30-oxygen-hub-biodiversity", [
      [600, 426],
      [971, 690],
    ]),
  },
];

const liveClippings: PressClipping[] = [
  {
    slug: "punjab-kesari-2026-10-26-sahas-chowk-plant-care",
    outlet: "Punjab Kesari",
    date: "2026-10-26",
    headline: "आई.एम.टी. स्थित साहस चौक पर स्वच्छता व पौध देखभाल अभियान संपन्न",
    title: "Cleanliness and plant-care drive completed at Sahas Chowk, IMT",
    summary:
      "Volunteers cleared waste around Sahas Chowk in IMT, trimmed and watered the saplings planted there and arranged water and food for stray animals.",
    topic: "Environment",
    image: clip("punjab-kesari-2026-10-26-sahas-chowk-plant-care", [
      [600, 1002],
      [862, 1440],
    ]),
    sourceUrl: post("De9nbEumfkL"),
  },
  {
    slug: "bhaskar-2026-10-26-chowk-cleanliness-plant-care",
    outlet: "Dainik Bhaskar",
    date: "2026-10-26",
    headline: "संस्था ने स्वच्छता व पौधे देखभाल अभियान चलाया",
    title: "Society runs cleanliness and plant-care campaign",
    summary:
      "Members cleaned the chowk and its surroundings in the IMT area and tended to the plants installed there so the junction stays green and clean.",
    topic: "Environment",
    image: clip("bhaskar-2026-10-26-chowk-cleanliness-plant-care", [
      [600, 1315],
      [657, 1440],
    ]),
    sourceUrl: post("De9nbEumfkL"),
  },
  {
    slug: "punjab-kesari-2026-10-19-park-cleanliness",
    outlet: "Punjab Kesari",
    date: "2026-10-19",
    headline: "पार्क में चलाया स्वच्छता अभियान",
    title: "Cleanliness drive carried out in a local park",
    summary:
      "The team removed plastic waste and overgrown shrubs from a public park in the IMT area and urged residents to keep public spaces clean.",
    topic: "Cleanliness",
    image: clip("punjab-kesari-2026-10-19-park-cleanliness", [
      [600, 820],
      [1054, 1440],
    ]),
    sourceUrl: post("Derj_6sOtkY"),
  },
  {
    slug: "amar-ujala-2026-10-12-health-camp-127",
    outlet: "Amar Ujala",
    date: "2026-10-12",
    headline: "साहस सोसाइटी ने 127 ग्रामीणों का स्वास्थ्य जांचा",
    title: "Sahas Society checks the health of 127 villagers",
    summary:
      "A free health camp organised by Sahas in Morkheri village gave 127 villagers check-ups, doctor consultations and free medicines.",
    topic: "Health",
    image: clip("amar-ujala-2026-10-12-health-camp-127", [
      [600, 697],
      [1167, 1356],
    ]),
    sourceUrl: post("DeYHbVBGQoQ"),
  },
  {
    slug: "punjab-kesari-2026-10-12-health-camp-127",
    outlet: "Punjab Kesari",
    date: "2026-10-12",
    headline: "नि:शुल्क स्वास्थ्य शिविर में 127 लोगों ने करवाई जांच",
    title: "127 people get check-ups at free health camp",
    summary:
      "Doctors examined patients at the Sahas free health camp and distributed medicines at no cost to those who needed them.",
    topic: "Health",
    image: clip("punjab-kesari-2026-10-12-health-camp-127", [
      [600, 835],
      [1030, 1434],
    ]),
    sourceUrl: post("DeYHbVBGQoQ"),
  },
  {
    slug: "haribhoomi-2026-10-12-health-camp-127",
    outlet: "Haribhoomi",
    date: "2026-10-12",
    headline: "शिविर में 127 लोगों की हुई जांच, नि:शुल्क दवाइयां भी वितरित की",
    title: "127 people examined at camp, free medicines distributed",
    summary:
      "Haribhoomi covered the Sahas health camp where 127 people were examined and given free medicines and health advice.",
    topic: "Health",
    image: clip("haribhoomi-2026-10-12-health-camp-127", [
      [600, 977],
      [884, 1440],
    ]),
    sourceUrl: post("DeYHbVBGQoQ"),
  },
  {
    slug: "punjab-kesari-2026-10-05-imt-road-potholes",
    outlet: "Punjab Kesari",
    date: "2026-10-05",
    headline: "साहस वैलफेयर सोसाइटी के सदस्यों ने भरे आई.एम.टी. मार्ग के गड्ढे",
    title: "Sahas members fill potholes on the IMT road",
    summary:
      "To prevent accidents, volunteers filled dangerous potholes on the main IMT road near the stadium so commuters can travel safely.",
    topic: "Road Safety",
    image: clip("punjab-kesari-2026-10-05-imt-road-potholes", [
      [600, 806],
      [1200, 1611],
    ]),
    sourceUrl: post("DeG4lnlOAwY"),
  },
  {
    slug: "punjab-kesari-2026-09-28-environment-cleanliness-drive",
    outlet: "Punjab Kesari",
    date: "2026-09-28",
    headline: "सोसाइटी सदस्यों ने पर्यावरण संरक्षण व स्वच्छता को लेकर चलाया विशेष अभियान",
    title: "Members run a special drive for the environment and cleanliness",
    summary:
      "Sahas members cleaned the area around previously planted saplings, added manure and water, and planted flowering plants nearby.",
    topic: "Environment",
    image: clip("punjab-kesari-2026-09-28-environment-cleanliness-drive", [
      [600, 462],
      [1200, 923],
    ]),
    sourceUrl: post("Dd03tdEGXJW"),
  },
  {
    slug: "bhaskar-2026-09-28-cleanliness-plant-protection",
    outlet: "Dainik Bhaskar",
    date: "2026-09-28",
    headline: "सोसाइटी का स्वच्छता व पौधा संरक्षण अभियान",
    title: "Society's cleanliness and sapling-protection campaign",
    summary:
      "Volunteers weeded, watered and protected saplings planted earlier in the IMT area and cleaned up the surrounding stretch.",
    topic: "Environment",
    image: clip("bhaskar-2026-09-28-cleanliness-plant-protection", [
      [600, 776],
      [1044, 1351],
    ]),
    sourceUrl: post("Dd03tdEGXJW"),
  },
  {
    slug: "bhaskar-2026-09-07-health-camp-170-workers",
    outlet: "Dainik Bhaskar",
    date: "2026-09-07",
    headline: "निशुल्क स्वास्थ्य शिविर में 170 मजदूरों को जांचा",
    title: "Free health camp checks 170 daily-wage workers",
    summary:
      "At the labour chowk on Suncity Road, doctors checked blood pressure, sugar and weight for about 170 workers who rarely get time off for medical care, and gave free medicines.",
    topic: "Health",
    image: clip("bhaskar-2026-09-07-health-camp-170-workers", [
      [600, 800],
      [1200, 1599],
    ]),
    sourceUrl: post("Dc-gABcOkk3"),
  },
  {
    slug: "punjab-kesari-2026-07-19-school-plantation-drive",
    outlet: "Punjab Kesari",
    date: "2026-07-19",
    headline: "स्कूल परिसर में चलाया स्वच्छता व विशाल पौधारोपण अभियान",
    title: "Cleanliness and mass plantation drive on a school campus",
    summary:
      "At the government school in Kharak Jatan village, Sahas cleaned the campus with students and staff and planted 101 saplings, which the school has pledged to look after.",
    topic: "Environment",
    image: clip("punjab-kesari-2026-07-19-school-plantation-drive", [[578, 690]]),
    sourceUrl: INSTAGRAM,
  },
];

export const pressClippings: PressClipping[] = [
  ...(SHOW_STAGING_CONTENT ? stagingClippings : []),
  ...liveClippings,
].sort((a, b) => b.date.localeCompare(a.date));

/** Unique outlets that have covered us, in order of first appearance. */
export const pressOutlets = [...new Set(pressClippings.map((c) => c.outlet))];
