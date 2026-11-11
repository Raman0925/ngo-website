import type { Program } from "~/types";

export const programs: Program[] = [
  {
    slug: "shiksha-education",
    title: "Shiksha: Learning for Every Child",
    cause: "Education",
    summary:
      "After-school learning centres, remedial classes and digital literacy that keep children in school and help them learn at grade level.",
    image: "hero",
    problem:
      "In the villages we work in, nearly half of children in Class 5 cannot read a Class 2 text. First-generation learners have no one at home who can help with homework, and many girls drop out after Class 8 because the nearest secondary school is too far.",
    approach: [
      "Run 42 Shiksha Kendras (community learning centres) open every evening, taught by trained local youth.",
      "Use activity-based Teaching at the Right Level (TaRL) methods so every child learns at their own pace.",
      "Provide bicycles, uniforms and stationery to girls moving to secondary school.",
      "Set up digital labs with offline content in Hindi and English for Classes 6–10.",
      "Hold monthly parent meetings so families stay invested in their children's learning.",
    ],
    locations: ["Hisar", "Fatehabad", "Sirsa", "Bhiwani"],
    outcomes: [
      { value: 12400, suffix: "+", label: "children enrolled in Shiksha Kendras" },
      { value: 78, suffix: "%", label: "can now read a Class 2 text, up from 41%" },
      { value: 1150, label: "girls supported into secondary school" },
    ],
    gallery: ["boyWriting", "booksApple", "childrenPeace", "youthStudying"],
    sdgs: [4, 5, 10],
  },
  {
    slug: "swasthya-health-nutrition",
    title: "Swasthya: Health & Nutrition",
    cause: "Health",
    summary:
      "Mobile health camps, anaemia screening and nutrition support for mothers, infants and the elderly in villages without regular access to doctors.",
    image: "healthWorker",
    problem:
      "Over half of women and children in rural Haryana are anaemic. The nearest community health centre can be 20 km away, and families often skip check-ups because a day's travel means a day's lost wages.",
    approach: [
      "Run monthly mobile health camps with a doctor, nurse and pharmacist in every partner village.",
      "Screen pregnant women and adolescent girls for anaemia, and follow up with iron supplementation.",
      "Train women as Swasthya Sakhis (health friends) to track pregnancies and child growth.",
      "Distribute take-home nutrition kits to malnourished children under five.",
    ],
    locations: ["Hisar", "Jind", "Bhiwani"],
    outcomes: [
      { value: 38000, suffix: "+", label: "patients seen in health camps" },
      { value: 6200, label: "women screened for anaemia" },
      { value: 92, suffix: "%", label: "institutional deliveries in partner villages" },
    ],
    gallery: ["healthWorker", "nutrition", "foodDistribution", "toddlerPlay"],
    sdgs: [2, 3, 5],
  },
  {
    slug: "sakhi-women-empowerment",
    title: "Sakhi: Women's Livelihoods",
    cause: "Women Empowerment",
    summary:
      "Self-help groups, skills training and market linkages that help women earn their own income and make decisions for their families.",
    image: "womenTogether",
    problem:
      "Women in our partner villages do most of the household and farm work but rarely control money. Without savings or a skill to sell, they have little say over their own health, their daughters' education or their future.",
    approach: [
      "Form and nurture women's self-help groups (SHGs) with regular savings and internal lending.",
      "Run 3-month tailoring, food processing and beauty-care courses with certified trainers.",
      "Teach financial literacy: opening bank accounts, using UPI and accessing government schemes.",
      "Connect SHG products to local markets, fairs and online buyers.",
    ],
    locations: ["Hisar", "Fatehabad", "Rohtak"],
    outcomes: [
      { value: 310, label: "self-help groups formed" },
      { value: 4200, suffix: "+", label: "women trained in a livelihood skill" },
      { value: 3, suffix: "x", label: "average rise in monthly household savings" },
    ],
    gallery: ["womenTogether", "tailoring", "digitalSkills", "farming"],
    sdgs: [1, 5, 8],
  },
  {
    slug: "harit-environment",
    title: "Harit: Green Villages",
    cause: "Environment",
    summary:
      "Tree plantation, water conservation and school eco-clubs that help villages adapt to heat and falling groundwater.",
    image: "seedlings",
    problem:
      "Groundwater in parts of Haryana is falling by over a metre a year, and summer temperatures now regularly cross 45°C. Small farmers and the children who walk to school in that heat feel it first.",
    approach: [
      "Plant and care for native trees with village panchayats and schools, with a three-year survival commitment.",
      "Revive village ponds and build rooftop rainwater harvesting at schools.",
      "Run eco-clubs in government schools that lead waste segregation and plastic-free drives.",
      "Train farmers in drip irrigation and natural farming practices.",
    ],
    locations: ["Hisar", "Sirsa"],
    outcomes: [
      { value: 85000, suffix: "+", label: "native saplings planted" },
      { value: 81, suffix: "%", label: "three-year sapling survival rate" },
      { value: 24, label: "village ponds revived" },
    ],
    gallery: ["seedlings", "trowel", "farming", "youthGroup"],
    sdgs: [6, 13, 15],
  },
  {
    slug: "sahyog-relief",
    title: "Sahyog: Emergency Relief",
    cause: "Relief",
    summary:
      "Rapid food, shelter and hygiene support for families hit by floods, heatwaves and other emergencies.",
    image: "foodDistribution",
    problem:
      "When disaster strikes, daily-wage families lose income overnight. They are often the last to receive government help and the first to fall into debt.",
    approach: [
      "Keep pre-positioned relief kits (dry rations, hygiene, tarpaulin) ready in our Hisar warehouse.",
      "Mobilise a 400-strong trained volunteer network within 48 hours.",
      "Help families access government compensation and rebuild livelihoods after the emergency.",
    ],
    locations: ["Haryana", "Punjab", "Himachal Pradesh"],
    outcomes: [
      { value: 21000, suffix: "+", label: "families reached with relief kits" },
      { value: 48, suffix: " hrs", label: "average response time" },
      { value: 400, label: "trained relief volunteers" },
    ],
    gallery: ["foodDistribution", "volunteersPacking", "volunteerTeam", "holdingHands"],
    sdgs: [1, 2, 11],
  },
];

export function getProgram(slug: string): Program | undefined {
  return programs.find((p) => p.slug === slug);
}
