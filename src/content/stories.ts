import type { Story } from "~/types";

/**
 * Stories from our drives, newest first. Every fact here comes from the newspaper reports in
 * press.ts and from the Sahas team. Only add a quote that a real person said and agreed to share,
 * and get written consent before naming anyone (from a parent or guardian for children).
 */
export const stories: Story[] = [
  {
    slug: "sahas-chowk-green-and-clean",
    title: "Keeping Sahas Chowk green and clean",
    name: "Sahas Chowk, IMT",
    location: "IMT, Rohtak",
    program: "green-drives",
    excerpt:
      "We look after Sahas Chowk in IMT, and keep coming back to clear the waste and care for the plants there.",
    image: "maintainedSign",
    date: "2026-10-26",
    body: [
      "Planting a sapling takes an afternoon. Keeping it alive through a Haryana summer takes months of coming back. That is why we look after green spots like Sahas Chowk in IMT, marked with 'Maintained by Sahas' boards.",
      "In September our volunteers went back to saplings we had planted earlier in the IMT area. They cleaned around them, weeded them, added manure and water, and planted flowering plants nearby. Punjab Kesari and Dainik Bhaskar both reported the drive.",
      "In October we were at Sahas Chowk. Volunteers cleared the waste around the chowk, trimmed and watered the plants, and arranged water and food for the stray animals that live around the junction. Both newspapers covered this drive too.",
      "We will keep going back, because a green spot only stays green if someone looks after it.",
    ],
  },
  {
    slug: "morkheri-health-camp-127-villagers",
    title: "127 free check-ups in Morkheri",
    name: "Morkheri village",
    location: "Morkheri, Haryana",
    program: "free-health-camps",
    excerpt:
      "At our free health camp in Morkheri village, 127 people saw a doctor, had their health checked and took home free medicines.",
    image: "healthCampCrowd",
    date: "2026-10-12",
    body: [
      "For many families in villages around IMT, seeing a doctor means a trip to the city and often a lost day's wages. So small problems like high blood pressure or high blood sugar go unchecked until they become serious.",
      "In October we took a free health camp to Morkheri village. Doctors examined 127 villagers, gave consultations and health advice, and handed out medicines free of cost to those who needed them.",
      "Amar Ujala, Punjab Kesari and Haribhoomi all reported the camp. It was one of more than 25 free health camps Sahas has run so far.",
    ],
  },
  {
    slug: "imt-road-potholes-filled",
    title: "Filling potholes on the IMT road",
    name: "IMT road",
    location: "IMT, Rohtak",
    program: "safer-roads",
    excerpt:
      "Dangerous potholes on the main IMT road near the stadium put two-wheelers at risk. Our volunteers filled them.",
    image: "potholeTeam",
    date: "2026-10-05",
    body: [
      "The main IMT road near the stadium is a busy road, and its potholes were hard to see at night. For people on two-wheelers, one bad pothole can mean a serious fall.",
      "Rather than wait, our volunteers got the material and filled the dangerous potholes themselves, so commuters could travel more safely. Punjab Kesari reported the drive.",
      "Filling a pothole is a quick fix. We also raise road problems with the authorities, so that they are repaired for good.",
    ],
  },
  {
    slug: "labour-chowk-health-camp",
    title: "Free health camp at the labour chowk",
    name: "Labour chowk, Suncity Road",
    location: "Suncity Road, Rohtak",
    program: "free-health-camps",
    excerpt:
      "Daily-wage workers rarely take a day off to see a doctor. So we took doctors to the labour chowk, and about 170 workers got free check-ups.",
    image: "healthCampDoctors",
    date: "2026-09-07",
    body: [
      "Every morning, daily-wage workers gather at the labour chowk on Suncity Road hoping to be hired for the day. For them, a visit to a doctor can mean losing a day's wages, so many put it off.",
      "In September we brought doctors to the chowk. They checked the blood pressure, blood sugar and weight of about 170 workers, and gave free medicines to those who needed them.",
      "Dainik Bhaskar reported the camp. Since then we have kept taking health camps to the places where people already are.",
    ],
  },
  {
    slug: "kharak-jatan-school-101-saplings",
    title: "101 saplings at Kharak Jatan school",
    name: "Government school, Kharak Jatan",
    location: "Kharak Jatan, Haryana",
    program: "green-drives",
    excerpt:
      "Students, teachers and our volunteers cleaned the school campus together and planted 101 saplings, which the school has promised to look after.",
    image: "childrenPlanting",
    date: "2026-07-19",
    body: [
      "In July we joined students and staff at the government school in Kharak Jatan village for a cleanliness and plantation drive.",
      "Together we cleaned the campus and planted 101 saplings in a single day. The school has pledged to look after them, so the children who planted them will see them grow.",
      "Punjab Kesari reported the drive. Getting children involved is one of the best ways to make sure the trees survive.",
    ],
  },
];

export function getStory(slug: string): Story | undefined {
  return stories.find((s) => s.slug === slug);
}
