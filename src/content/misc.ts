import { hasTaxApproval } from "~/lib/credentials";
import type { Faq, GalleryItem, Job, Report, Stat } from "~/types";

export const headlineStats: Stat[] = [
  { value: 150, suffix: "+", label: "community drives" },
  { value: 25, suffix: "+", label: "free health check-up camps" },
  { value: 3_000, suffix: "+", compact: true, label: "patients covered" },
  { value: 12_700, suffix: "+", compact: true, label: "saplings planted" },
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

export const impactLadder: { amount: number; label: string }[] = [
  { amount: 500, label: "helps put up bird feeders and water bowls through the summer" },
  { amount: 1000, label: "helps buy saplings, manure and water for a plantation drive" },
  { amount: 2000, label: "helps buy clean-up kits for a clean-up drive" },
  { amount: 5000, label: "helps buy material to fill dangerous potholes on a busy road" },
  {
    amount: 10000,
    label: "helps buy free medicines and blood-sugar test strips for a health camp",
  },
];

export const reports: Report[] = [
  {
    year: "2019",
    title: "Society Registration Certificate",
    file: "/documents/registration-certificate.pdf",
    kind: "Certificate",
  },
];

export const jobs: Job[] = [
  {
    slug: "social-media-marketing-intern",
    title: "Social Media Marketing Intern (Unpaid)",
    location: "Remote / Haryana",
    type: "Internship",
    summary:
      "An unpaid internship (about 30 hours a week) growing SAHAS on Instagram, Facebook and LinkedIn. You get an internship certificate and a letter of recommendation on completion.",
    responsibilities: [
      "Plan a weekly content calendar for Instagram, Facebook and LinkedIn.",
      "Design posts and edit short reels from drive photos and videos.",
      "Write captions in Hindi and English and reply to comments and messages.",
      "Promote upcoming volunteer drives and fundraising campaigns.",
      "Track reach and followers and share a short monthly report.",
    ],
    requirements: [
      "Comfortable with Instagram and reels; Canva or CapCut skills.",
      "Good written Hindi and English.",
      "Can give around 30 hours a week.",
      "Students and freshers welcome. This role is unpaid.",
    ],
  },
];

export const gallery: GalleryItem[] = [
  {
    image: "fieldTeam",
    album: "Environment",
    caption: "Team SAHAS before a plantation drive in the IMT area",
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
  { image: "maintainedSign", album: "Environment", caption: "A green spot maintained by SAHAS" },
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

export const galleryVideos: { youtubeId: string; title: string }[] = [];

const taxFaqs: Faq[] = [
  {
    group: "Tax & receipts",
    question: "Is my donation tax-deductible?",
    answer:
      "Yes. Donations qualify for a 50% deduction under Section 133 of the Income-tax Act, 2025 (earlier Section 80G) if you file under the old tax regime. The new tax regime does not allow this deduction.",
  },
  {
    group: "Tax & receipts",
    question: "When will I receive my donation certificate?",
    answer:
      "We send a receipt within 7 working days. The official certificate, Form 114 (earlier Form 10BE), follows after the tax year ends, once we have filed our donation statement with the Income Tax Department.",
  },
  {
    group: "Tax & receipts",
    question: "What details do I need to share?",
    answer: "Your full name as per PAN, PAN number, address and the transaction reference.",
  },
  {
    group: "Tax & receipts",
    question: "Are cash donations eligible?",
    answer:
      "Cash donations above ₹2,000 are not eligible for the deduction. Please use bank transfer or UPI.",
  },
];

const receiptFaqs: Faq[] = [
  {
    group: "Tax & receipts",
    question: "Will I get a receipt?",
    answer:
      "Yes. Send us your name, address and transaction reference on WhatsApp or email, and we will send your receipt within 7 working days.",
  },
  {
    group: "Tax & receipts",
    question: "Is my donation tax-deductible?",
    answer:
      "Please message us before you donate if you need a tax-deduction certificate, so we can confirm what we can issue. We list our tax registrations on the Transparency page.",
  },
];

export const faqs: Faq[] = [
  {
    group: "Donations",
    question: "How can I donate to SAHAS Welfare Society?",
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
  ...(hasTaxApproval ? taxFaqs : receiptFaqs),
  {
    group: "Volunteering",
    question: "Who can volunteer?",
    answer:
      "Anyone above 18 can volunteer. Under-18s can join our drives with a parent's consent and an adult alongside them.",
  },
  {
    group: "Volunteering",
    question: "Can I volunteer remotely?",
    answer:
      "Yes — we can use help with design, writing, translation and social media. Message us on WhatsApp and tell us what you can do.",
  },
  {
    group: "Volunteering",
    question: "Do I get a certificate?",
    answer: "Yes, volunteers who complete 20 or more hours receive a certificate of appreciation.",
  },
  {
    group: "General",
    question: "Is SAHAS Welfare Society a registered NGO?",
    answer:
      "Yes. We are registered under the Haryana Registration and Regulation of Societies Act, 2012 (Reg. No. HR-014-2019-02710, 31 May 2019). You can see the certificate, and check it on the Haryana government portal, from our Transparency page.",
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
      "Visit our Partner page or message us on WhatsApp. We will share a proposal, a budget and our registration documents.",
  },
];
