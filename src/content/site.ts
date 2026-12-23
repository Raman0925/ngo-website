import { posts } from "./blog";
import { campaigns } from "./campaigns";
import { projects } from "./projects";
import type { NavGroup, NavLink } from "~/types";

export const site = {
  name: "SAHAS Welfare Society",
  shortName: "SAHAS",
  tagline: "Spreading Around Happiness And Smiles.",
  description:
    "SAHAS Welfare Society is a volunteer-led non-profit running plantation and clean-up drives, free health camps, road-safety campaigns and animal-care work since 2019.",
  url: (import.meta.env?.VITE_SITE_URL as string | undefined) || "https://sahaswelfaresociety.in",
  founded: 2019,
  mission:
    "To bring people together for hands-on work that keeps our city green and clean, our roads safe and our communities healthy — spreading happiness and smiles along the way.",
  vision:
    "A greener, healthier and more caring city, where every citizen takes responsibility for their community.",
  causes: ["Environment", "Health", "Cleanliness", "Road Safety", "Animal Care"],
  contact: {
    email: "welfaresocietysahas@gmail.com",
    phone: "+91 74041 12023",
    phoneHref: "tel:+917404112023",
    landline: "+91 1262 315710",
    landlineHref: "tel:+911262315710",
    whatsapp: "917404112023",
    whatsappCommunityUrl: "https://chat.whatsapp.com/DJ5fNg5QKxi0TcvqU1E8VS",
    address: {
      street: "F-21, Inderprastha Society, Sonipat Road",
      city: "Rohtak",
      state: "Haryana",
      postalCode: "124001",
      country: "India",
    },
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Inderprastha+Society+Sonipat+Road+Rohtak+Haryana+124001",
    hours: "Monday – Saturday, 10:00 am – 6:00 pm IST",
  },
  social: {
    instagram: "https://www.instagram.com/sahas_welfare_society/",
    facebook: "https://www.facebook.com/1251806838008903",
    threads: "https://www.threads.com/@sahas_welfare_society",
    linkedin: "",
    x: "",
    youtube: "",
  },
  registration: {
    type: "Society registered under the Haryana Registration and Regulation of Societies Act, 2012 (District Registrar, Rohtak, 31 May 2019)",
    regNo: "HR-014-2019-02710",
    certificateImage: "/documents/registration-certificate.webp",
    certificateFile: "/documents/registration-certificate.pdf",
    verifyUrl:
      "https://dic.haryanaindustries.gov.in/verify/societyregistration/id/137174/reg/06-014-2019-02710",
    darpan: "",
    pan: "ABEAS4936R",
    twelveA: "",
    eightyG: "",
    csr1: "",
    fcra: "",
  },
  bank: {
    accountName: "SAHAS Welfare Society",
    accountNumber: "745901010050154",
    ifsc: "UBIN0574597",
    bank: "Union Bank of India",
    branch: "Model Town, Rohtak",
    upiId: "welfaresocietysahas@okhdfcbank",
    upiPayeeName: "SAHAS Welfare Society",
  },
  donationUrl: "",
};

export const mainNav: NavGroup[] = [
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Our Story", href: "/about", description: "Mission, vision, values and journey" },
      {
        label: "Our Team",
        href: "/about/team",
        description: "Founders, governing body and advisors",
      },
      {
        label: "Transparency",
        href: "/transparency",
        description: "Registration, certificate and bank details",
      },
      { label: "Impact", href: "/impact", description: "Numbers, SDGs and where we work" },
    ],
  },
  {
    label: "Our Work",
    href: "/programs",
    children: [
      {
        label: "All Programs",
        href: "/programs",
        description: "Plantations, health camps, clean-ups, road safety",
      },
      {
        label: "SAHAS Chowk",
        href: "/programs/safer-roads/sahas-chowk",
        description: "The roundabout we adopted in IMT",
      },
      { label: "Stories", href: "/stories", description: "What happened at our drives" },
      ...(campaigns.length > 0
        ? [{ label: "Campaigns", href: "/campaigns", description: "Time-bound appeals" }]
        : []),
      ...projects.flatMap((p) =>
        p.nav
          ? [{ label: p.nav.label, href: `/projects/${p.slug}`, description: p.nav.description }]
          : [],
      ),
      { label: "Gallery", href: "/gallery", description: "Photos and videos from the field" },
    ],
  },
  {
    label: "Get Involved",
    href: "/get-involved",
    children: [
      { label: "Volunteer", href: "/volunteer", description: "Give your time and skills" },
      {
        label: "Partner / CSR",
        href: "/partner",
        description: "Corporate and foundation partnerships",
      },
      { label: "Fundraise", href: "/fundraise", description: "Run a fundraiser for SAHAS" },
      { label: "Careers", href: "/careers", description: "Internships and open roles" },
    ],
  },
  {
    label: "Updates",
    href: "/events",
    children: [
      ...(posts.length > 0
        ? [{ label: "Blog & News", href: "/blog", description: "Insights and updates" }]
        : []),
      { label: "Volunteer drives", href: "/events", description: "Join a weekend drive" },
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
      { label: "My drives", href: "/account" },
      { label: "Partner / CSR", href: "/partner" },
      { label: "Road-safety partnership", href: "/partner/road-safety" },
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
