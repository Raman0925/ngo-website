import { projects } from "./projects";
import type { NavGroup, NavLink } from "~/types";

export const site = {
  name: "Sahas Welfare Society",
  shortName: "Sahas",
  tagline: "Spreading Around Happiness And Smiles.",
  description:
    "Sahas Welfare Society is a volunteer-led non-profit running plantation and clean-up drives, free health camps, road-safety campaigns and animal-care work since 2019.",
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
    /** Office landline (from the Sahas banner). */
    landline: "+91 1262 315710",
    landlineHref: "tel:+911262315710",
    /** WhatsApp number in international format, digits only. All forms send here. */
    whatsapp: "917404112023",
    /** Invite link to the "Sahas Volunteers" WhatsApp Community. */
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
    /** Leave empty until the account exists — empty links are hidden everywhere. */
    linkedin: "",
    x: "",
    youtube: "",
  },
  /**
   * Registration details. Fill in the real values — anything left empty is hidden
   * on the site (footer, Donate, Transparency and Partner pages).
   */
  registration: {
    /** e.g. "Society registered under the Haryana Registration and Regulation of Societies Act, 2012" */
    type: "Society registered under the Haryana Registration and Regulation of Societies Act, 2012 (District Registrar, Rohtak, 31 May 2019)",
    regNo: "HR-014-2019-02710",
    certificateImage: "/documents/registration-certificate.webp",
    certificateFile: "/documents/registration-certificate.pdf",
    verifyUrl:
      "https://dic.haryanaindustries.gov.in/verify/societyregistration/id/137174/reg/06-014-2019-02710",
    darpan: "",
    pan: "",
    twelveA: "",
    eightyG: "",
    csr1: "",
    fcra: "",
  },
  bank: {
    accountName: "Sahas Welfare Society",
    accountNumber: "000000000000",
    ifsc: "SBIN0000000",
    bank: "State Bank of India",
    branch: "Main branch (dummy)",
    /**
     * Live UPI ID. If you change it, regenerate the QR code in
     * src/features/donate/upi-qr.svg so both point to the same account.
     */
    upiId: "amitkadian29794-1@okhdfcbank",
    /**
     * Name registered on the UPI ID (the bank shows "Amit kadian"). UPI apps display the
     * bank-verified name before payment, so keep this the same person. Used as the payee name
     * (pn) in UPI payment links.
     */
    upiPayeeName: "Amit Kadian",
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
      {
        label: "Transparency",
        href: "/transparency",
        description: "Reports, financials, certificates",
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
      { label: "Stories", href: "/stories", description: "What happened at our drives" },
      {
        label: "Campaigns",
        href: "/campaigns",
        description: "Time-bound appeals, when we run them",
      },
      // Project pages, from projects.ts (staging-only projects aren't on the live site).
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
      { label: "Fundraise", href: "/fundraise", description: "Run a fundraiser for Sahas" },
      { label: "Careers", href: "/careers", description: "Join our team" },
    ],
  },
  {
    label: "Updates",
    href: "/blog",
    children: [
      { label: "Blog & News", href: "/blog", description: "Insights and updates" },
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
