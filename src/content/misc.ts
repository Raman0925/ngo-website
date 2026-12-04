import type { EventItem, Faq, GalleryItem, Job, Partner, Report, Stat, Testimonial } from "~/types";

/* ---------------------------------- Impact --------------------------------- */

/** Real, verifiable numbers from our 2026 field work and press coverage. Update as work grows. */
export const headlineStats: Stat[] = [
  { value: 150, suffix: "+", label: "community drives" },
  { value: 25, suffix: "+", label: "free health check-up camps" },
  { value: 3_000, suffix: "+", compact: true, label: "patients covered" },
  { value: 2_700, suffix: "+", compact: true, label: "saplings planted" },
];

export const yearlyImpact: { year: string; children: number; women: number; patients: number }[] = [
  { year: "2022", children: 6800, women: 1900, patients: 14200 },
  { year: "2023", children: 8400, women: 2600, patients: 19500 },
  { year: "2024", children: 9900, women: 3100, patients: 26800 },
  { year: "2025", children: 11300, women: 3800, patients: 33100 },
  { year: "2026", children: 12400, women: 4200, patients: 38000 },
];

/** Fund utilisation in % for the latest financial year. Must sum to 100. */
export const fundUtilisation: { label: string; value: number }[] = [
  { label: "Programs", value: 86 },
  { label: "Administration", value: 9 },
  { label: "Fundraising", value: 5 },
];

export const sdgs: Record<number, string> = {
  1: "No Poverty",
  2: "Zero Hunger",
  3: "Good Health & Well-being",
  4: "Quality Education",
  5: "Gender Equality",
  6: "Clean Water & Sanitation",
  8: "Decent Work & Economic Growth",
  10: "Reduced Inequalities",
  11: "Sustainable Cities & Communities",
  13: "Climate Action",
  15: "Life on Land",
};

/** "How your money helps" — shown on Home and Donate. */
export const impactLadder: { amount: number; label: string }[] = [
  { amount: 500, label: "buys a year's notebooks and stationery for one child" },
  { amount: 1000, label: "funds a month of evening classes for 4 children" },
  { amount: 2000, label: "provides anaemia screening and iron supplements for 10 women" },
  { amount: 5000, label: "trains one woman in tailoring for three months" },
  { amount: 10000, label: "runs a full-day mobile health camp for a village" },
];

export const evaluations: { title: string; org: string; year: string; summary: string }[] = [
  {
    title: "Learning outcomes study of Shiksha Kendras",
    org: "Independent evaluator (placeholder)",
    year: "2025",
    summary:
      "Found a 37-point improvement in reading levels among children attending Kendras for 12+ months.",
  },
  {
    title: "Social return on investment of the Sakhi program",
    org: "Independent evaluator (placeholder)",
    year: "2024",
    summary:
      "Estimated every ₹1 invested generated ₹4.2 in social and economic value for participating households.",
  },
];

/* ------------------------------- Testimonials ------------------------------ */

export const testimonials: Testimonial[] = [
  {
    quote:
      "Sahas is one of the few partners who send us real numbers every quarter, not just photos. Our employees love volunteering with them.",
    name: "CSR Head",
    role: "Manufacturing company (CSR partner)",
  },
  {
    quote:
      "I've given monthly for three years. The annual report shows exactly where every rupee went.",
    name: "Ritu Arora",
    role: "Monthly donor, Gurugram",
  },
  {
    quote: "Volunteering at the Shiksha Kendra every Sunday is the best part of my week.",
    name: "Aman Khurana",
    role: "Volunteer since 2023",
  },
];

/* --------------------------------- Partners -------------------------------- */

export const partners: Partner[] = [
  { name: "Haryana Steel Works", type: "CSR" },
  { name: "GreenField Agro", type: "CSR" },
  { name: "Bharat Fintech", type: "CSR" },
  { name: "The Asha Foundation", type: "Foundation" },
  { name: "Local District Administration", type: "Government" },
  { name: "Local Gram Panchayats", type: "Community" },
  { name: "Nirmaan Trust", type: "Foundation" },
  { name: "Sunrise Pharma", type: "CSR" },
];

/* --------------------------------- Reports --------------------------------- */

export const reports: Report[] = [
  {
    year: "2025–26",
    title: "Annual Report 2025–26",
    file: "/reports/annual-report-2025-26.pdf",
    kind: "Annual Report",
  },
  {
    year: "2024–25",
    title: "Annual Report 2024–25",
    file: "/reports/annual-report-2024-25.pdf",
    kind: "Annual Report",
  },
  {
    year: "2025–26",
    title: "Audited Financial Statements 2025–26",
    file: "/reports/audited-financials-2025-26.pdf",
    kind: "Audited Financials",
  },
  {
    year: "2024–25",
    title: "Audited Financial Statements 2024–25",
    file: "/reports/audited-financials-2024-25.pdf",
    kind: "Audited Financials",
  },
  {
    year: "—",
    title: "Society Registration Certificate",
    file: "/documents/registration-certificate.pdf",
    kind: "Certificate",
  },
  {
    year: "—",
    title: "12A Registration",
    file: "/documents/12a-certificate.pdf",
    kind: "Certificate",
  },
  { year: "—", title: "80G Approval", file: "/documents/80g-certificate.pdf", kind: "Certificate" },
  {
    year: "—",
    title: "CSR-1 Registration",
    file: "/documents/csr1-certificate.pdf",
    kind: "Certificate",
  },
  {
    year: "—",
    title: "NGO Darpan Registration",
    file: "/documents/darpan-certificate.pdf",
    kind: "Certificate",
  },
  {
    year: "—",
    title: "Child Protection Policy",
    file: "/documents/child-protection-policy.pdf",
    kind: "Policy",
  },
  {
    year: "—",
    title: "Conflict of Interest Policy",
    file: "/documents/conflict-of-interest-policy.pdf",
    kind: "Policy",
  },
  {
    year: "—",
    title: "Whistleblower Policy",
    file: "/documents/whistleblower-policy.pdf",
    kind: "Policy",
  },
];

/* ---------------------------------- Events --------------------------------- */

/** `address` feeds the ICS file, Google Calendar link and Event JSON-LD — for a real upcoming
 * event, use the full venue address so attendees can find it. */
export const events: EventItem[] = [
  {
    slug: "run-for-shiksha-2026",
    title: "Run for Shiksha 2026",
    summary: "A 5K and 10K charity run to fund evening classes for 1,000 children.",
    image: "friendsSunset",
    start: "2026-12-13T06:30:00+05:30",
    end: "2026-12-13T10:00:00+05:30",
    venue: "Town Park",
    address: "Town Park, Haryana",
    registerUrl: "https://forms.google.com/",
    body: [
      "Lace up for a cause! Choose the 5K fun run or the 10K timed run. Every registration fee goes directly to the Shiksha program.",
      "All finishers receive a medal, breakfast and an e-certificate. Families and children are welcome on the 5K route.",
    ],
  },
  {
    slug: "sakhi-mela-2027",
    title: "Sakhi Mela 2027",
    summary: "An exhibition and sale of products made by 50+ women's self-help groups.",
    image: "tailoring",
    start: "2027-01-24T10:00:00+05:30",
    end: "2027-01-25T19:00:00+05:30",
    venue: "Community Hall, Sector 15",
    address: "Community Hall, Sector 15, Haryana",
    body: [
      "Shop handmade clothing, pickles, papads, jute bags and more — all made by members of Sakhi self-help groups.",
      "Entry is free. Corporate buyers can enquire about bulk gifting orders at the help desk.",
    ],
  },
  {
    slug: "monsoon-plantation-drive-2026",
    title: "Monsoon Plantation Drive 2026",
    summary:
      "1,200 volunteers planted 15,000 native saplings across 12 villages in a single weekend.",
    image: "seedlings",
    start: "2026-07-18T07:00:00+05:30",
    end: "2026-07-19T13:00:00+05:30",
    venue: "12 partner villages",
    address: "Haryana",
    body: [
      "Thank you to every volunteer, school and panchayat who joined us. Each sapling has been geo-tagged and will be cared for over the next three years.",
    ],
  },
  {
    slug: "annual-day-2026",
    title: "Sahas Annual Day 2026",
    summary: "Celebrating 14 years with our communities, donors and volunteers.",
    image: "childrenPeace",
    start: "2026-04-12T17:00:00+05:30",
    end: "2026-04-12T20:00:00+05:30",
    venue: "Auditorium, Government College",
    address: "Haryana",
    body: [
      "Children from our Shiksha Kendras performed, and we released our 2025–26 annual report.",
    ],
  },
];

export function getEvent(slug: string): EventItem | undefined {
  return events.find((e) => e.slug === slug);
}

/* ----------------------------------- Jobs ---------------------------------- */

export const jobs: Job[] = [
  {
    slug: "program-coordinator-education",
    title: "Program Coordinator – Education",
    location: "Haryana",
    type: "Full-time",
    summary:
      "Lead 15 Shiksha Kendras: train facilitators, track learning outcomes and work with schools and parents.",
    responsibilities: [
      "Plan and monitor the day-to-day running of 15 learning centres.",
      "Train and mentor community facilitators every month.",
      "Run quarterly learning assessments and report results.",
    ],
    requirements: [
      "Graduate (B.Ed./MSW preferred) with 3+ years in education programs.",
      "Fluent in Hindi; comfortable with field travel.",
      "Working knowledge of Excel or Google Sheets.",
    ],
  },
  {
    slug: "community-health-mobiliser",
    title: "Community Health Mobiliser",
    location: "Haryana",
    type: "Full-time",
    summary:
      "Mobilise communities for health camps and support Swasthya Sakhis in follow-up visits.",
    responsibilities: [
      "Plan health camps with village leaders and ASHA workers.",
      "Support Swasthya Sakhis with home visits and record keeping.",
    ],
    requirements: ["Class 12 pass; ANM/GNM a plus.", "From or familiar with the local area."],
  },
  {
    slug: "communications-intern",
    title: "Communications Intern",
    location: "Haryana / Remote",
    type: "Internship",
    summary:
      "A 3-month internship writing stories, managing social media and helping with our newsletter.",
    responsibilities: [
      "Write two field stories per month.",
      "Create posts for Instagram and LinkedIn.",
    ],
    requirements: ["Strong written English and Hindi.", "Basic Canva skills."],
  },
];

/* --------------------------------- Gallery --------------------------------- */

export const gallery: GalleryItem[] = [
  {
    image: "fieldTeam",
    album: "Environment",
    caption: "Team Sahas before a plantation drive in the IMT area",
  },
  {
    image: "fieldPlanting",
    album: "Environment",
    caption: "Planting saplings along the boundary wall",
  },
  { image: "fieldRow", album: "Environment", caption: "A row of new saplings takes shape" },
  { image: "fieldWatering", album: "Environment", caption: "Watering every sapling by hand" },
  {
    image: "fieldTreeGuards",
    album: "Community",
    caption: "Villagers contribute pipes for irrigation",
  },
  { image: "fieldPair", album: "Environment", caption: "Firming the soil around a young tree" },
  { image: "fieldDigging", album: "Environment", caption: "Digging pits for the plantation" },
  { image: "fieldPlantingRow", album: "Environment", caption: "Volunteers working down the row" },
  { image: "fieldHose", album: "Environment", caption: "Irrigating the new plantation" },
  {
    image: "kargilPlantation",
    album: "Environment",
    caption: "Kargil Vijay Diwas plantation at Oxygen Stadium",
  },
  { image: "childrenPlanting", album: "Environment", caption: "Schoolchildren planting saplings" },
  { image: "saplingCare", album: "Environment", caption: "Caring for the saplings we planted" },
  { image: "maintainedSign", album: "Environment", caption: "A green spot maintained by Sahas" },
  {
    image: "healthCampDoctors",
    album: "Health",
    caption: "Our volunteer doctors at a free health camp",
  },
  { image: "healthCampCrowd", album: "Health", caption: "Villagers at a free medical camp" },
  { image: "stadiumCleanup", album: "Community", caption: "Stadium clean-up drive" },
  {
    image: "cleanupBanner",
    album: "Community",
    caption: "Bags of rubbish collected at a clean-up",
  },
  { image: "cleanupFamily", album: "Community", caption: "Families join our clean-up drives" },
  { image: "potholeTeam", album: "Community", caption: "Potholes filled on the IMT road" },
  {
    image: "roadSafetyDrive",
    album: "Events",
    caption: "Road-safety drive: a plant for every seat belt",
  },
  {
    image: "roadSafetyKids",
    album: "Education",
    caption: "Road-safety session with schoolchildren",
  },
  { image: "schoolTalk", album: "Education", caption: "Awareness talk at a school" },
  { image: "birdFeeder", album: "Community", caption: "Putting up bird feeders and water bowls" },
  { image: "animalFeeding", album: "Community", caption: "Food and water for stray animals" },
];

/**
 * Optional long-form YouTube films (shown above the Instagram reels on /gallery).
 * Instagram reels live in src/content/videos.ts.
 */
export const galleryVideos: { youtubeId: string; title: string }[] = [];

/* ----------------------------------- FAQs ---------------------------------- */

export const faqs: Faq[] = [
  {
    group: "Donations",
    question: "How can I donate to Sahas Welfare Society?",
    answer:
      "You can donate by bank transfer (NEFT/RTGS/IMPS) or UPI using the details on our Donate page. After paying, send us your details on WhatsApp or email so we can issue your receipt.",
  },
  {
    group: "Donations",
    question: "Can I set up a monthly donation?",
    answer:
      "Yes. Set up a standing instruction with your bank or a UPI AutoPay mandate to our account, and tell us on WhatsApp so we can send you a consolidated receipt.",
  },
  {
    group: "Donations",
    question: "Can I donate in memory of someone or on a special occasion?",
    answer:
      "Absolutely. Mention the occasion when you message us and we will send a personalised e-card.",
  },
  {
    group: "Donations",
    question: "Do you accept donations from outside India?",
    answer:
      "We do not currently hold FCRA registration, so we can only accept donations from Indian citizens using Indian bank accounts.",
  },
  {
    group: "Tax & 80G",
    question: "Is my donation tax-deductible?",
    answer:
      "Yes. Sahas Welfare Society is approved under Section 80G of the Income Tax Act, so donations qualify for a 50% deduction if you file under the old tax regime. The new tax regime does not allow 80G deductions.",
  },
  {
    group: "Tax & 80G",
    question: "When will I receive my 80G certificate?",
    answer:
      "We send a donation receipt within 7 working days. The official certificate in Form 10BE is issued after we file Form 10BD with the Income Tax Department, before 31 May following the financial year.",
  },
  {
    group: "Tax & 80G",
    question: "What details do I need to share for 80G?",
    answer: "Your full name as per PAN, PAN number, address and the transaction reference.",
  },
  {
    group: "Tax & 80G",
    question: "Are cash donations eligible for 80G?",
    answer:
      "Cash donations above ₹2,000 are not eligible for deduction under 80G. Please use bank transfer or UPI.",
  },
  {
    group: "Volunteering",
    question: "Who can volunteer?",
    answer:
      "Anyone above 18 can volunteer. Students under 18 can join our school eco-clubs and events with a parent's consent.",
  },
  {
    group: "Volunteering",
    question: "Can I volunteer remotely?",
    answer:
      "Yes — we need help with design, writing, translation, data entry and online tutoring. Choose 'Remote' on the volunteer form.",
  },
  {
    group: "Volunteering",
    question: "Do I get a certificate?",
    answer: "Yes, volunteers who complete 20 or more hours receive a certificate of appreciation.",
  },
  {
    group: "General",
    question: "Is Sahas Welfare Society a registered NGO?",
    answer:
      "Yes. We are a registered society with 12A, 80G and CSR-1 registrations and listed on NGO Darpan. All certificates are on our Transparency page.",
  },
  {
    group: "General",
    question: "Where do you work?",
    answer:
      "We work in and around the IMT area in Haryana — its parks and roads, and nearby villages such as Morkheri and Kharak Jatan.",
  },
  {
    group: "General",
    question: "How can my company partner with you for CSR?",
    answer:
      "Visit our Partner page or message us on WhatsApp. We share proposals, budgets and impact reports aligned with Schedule VII.",
  },
];
