import type { NavGroup, NavLink } from "~/types";

/**
 * Global site settings. ALL values below are DUMMY placeholders —
 * replace them with Sahas Welfare Society's real details before launch.
 */
export const site = {
  name: "Sahas Welfare Society",
  shortName: "Sahas",
  tagline: "Courage to change a life.",
  description:
    "Sahas Welfare Society is a registered non-profit in Haryana, India, working on education, health, women's empowerment and the environment for underserved communities since 2012.",
  url: (import.meta.env?.VITE_SITE_URL as string | undefined) || "https://sahas-welfare-society.ramankumarkannaujiya.workers.dev",
  founded: 2012,
  mission:
    "To give every child, woman and family in underserved communities the education, health and livelihood they need to live with dignity.",
  vision: "An India where the place you are born no longer decides how far you can go.",
  causes: ["Education", "Health", "Women Empowerment", "Environment"],
  contact: {
    email: "contact@sahaswelfare.org",
    phone: "+91 98962 27190",
    phoneHref: "tel:+919896227190",
    /** WhatsApp number in international format, digits only. All forms send here. */
    whatsapp: "919896227190",
    address: {
      street: "House No. 214, Sector 15",
      city: "Hisar",
      state: "Haryana",
      postalCode: "125001",
      country: "India",
    },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sector+15+Hisar+Haryana",
    hours: "Monday – Saturday, 10:00 am – 6:00 pm IST",
  },
  social: {
    instagram: "https://www.instagram.com/",
    linkedin: "https://www.linkedin.com/",
    facebook: "https://www.facebook.com/",
    x: "https://x.com/",
    youtube: "https://www.youtube.com/",
  },
  registration: {
    type: "Society registered under the Haryana Registration and Regulation of Societies Act, 2012",
    regNo: "HR/018/2012/00000 (dummy)",
    darpan: "HR/2012/0000000 (dummy)",
    pan: "AAATS0000X (dummy)",
    twelveA: "AAATS0000XE20210 (dummy)",
    eightyG: "AAATS0000XF20210 (dummy)",
    csr1: "CSR00000000 (dummy)",
    fcra: "Not applicable",
  },
  bank: {
    accountName: "Sahas Welfare Society",
    accountNumber: "000000000000",
    ifsc: "SBIN0000000",
    bank: "State Bank of India",
    branch: "Sector 15, Hisar",
    upiId: "sahaswelfare@sbi",
  },
  /**
   * Hosted donation page (Razorpay / Stripe / Donorbox). Leave empty until a
   * provider is activated — the Donate page then uses bank/UPI + WhatsApp.
   */
  donationUrl: "",
};

export const mainNav: NavGroup[] = [
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Our Story", href: "/about", description: "Mission, vision, values and journey" },
      { label: "Our Team", href: "/about/team", description: "Founders, trustees and advisors" },
      { label: "Transparency", href: "/transparency", description: "Reports, financials, certificates" },
      { label: "Impact", href: "/impact", description: "Numbers, SDGs and evaluations" },
    ],
  },
  {
    label: "Our Work",
    href: "/programs",
    children: [
      { label: "All Programs", href: "/programs", description: "Education, health, women, environment" },
      { label: "Stories of Change", href: "/stories", description: "Real lives, real change" },
      { label: "Campaigns", href: "/campaigns", description: "Urgent appeals you can back today" },
      { label: "Gallery", href: "/gallery", description: "Photos and videos from the field" },
    ],
  },
  {
    label: "Get Involved",
    href: "/get-involved",
    children: [
      { label: "Volunteer", href: "/volunteer", description: "Give your time and skills" },
      { label: "Partner / CSR", href: "/partner", description: "Corporate and foundation partnerships" },
      { label: "Fundraise", href: "/fundraise", description: "Run a fundraiser for Sahas" },
      { label: "Careers", href: "/careers", description: "Join our team" },
    ],
  },
  {
    label: "Updates",
    href: "/blog",
    children: [
      { label: "Blog & News", href: "/blog", description: "Insights and updates" },
      { label: "Events", href: "/events", description: "Upcoming and past events" },
      { label: "Media & Press", href: "/media", description: "Press coverage and brand kit" },
    ],
  },
];

export const footerLinks: { title: string; links: NavLink[] }[] = [
  {
    title: "Organisation",
    links: [
      { label: "About us", href: "/about" },
      { label: "Our team", href: "/about/team" },
      { label: "Transparency", href: "/transparency" },
      { label: "Impact", href: "/impact" },
      { label: "Careers", href: "/careers" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { label: "Donate", href: "/donate" },
      { label: "Volunteer", href: "/volunteer" },
      { label: "Partner / CSR", href: "/partner" },
      { label: "Fundraise", href: "/fundraise" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of use", href: "/terms" },
      { label: "Refund policy", href: "/refund-policy" },
      { label: "Safeguarding", href: "/safeguarding" },
      { label: "Cookie policy", href: "/cookies" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];
