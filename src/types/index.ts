/** Shared content types. Every file in src/content is validated against these at build time. */

export interface ImageAsset {
  id: string;
  /** Remote or local URL of the original image. */
  src: string;
  alt: string;
  credit: string;
  license: "Unsplash License" | "AI-generated" | "Own photography" | "CC0";
  sourceUrl: string;
  width: number;
  height: number;
}

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  href: string;
  children: NavLink[];
}

export interface Stat {
  value: number;
  suffix?: string;
  label: string;
}

export type CauseArea = "Education" | "Health" | "Women Empowerment" | "Environment" | "Relief";

export interface Program {
  slug: string;
  title: string;
  cause: CauseArea;
  summary: string;
  image: string;
  problem: string;
  approach: string[];
  locations: string[];
  outcomes: Stat[];
  gallery: string[];
  sdgs: number[];
}

export interface Story {
  slug: string;
  title: string;
  name: string;
  location: string;
  program: string;
  excerpt: string;
  image: string;
  date: string;
  body: string[];
  quote: string;
}

export interface Campaign {
  slug: string;
  title: string;
  summary: string;
  image: string;
  goal: number;
  raised: number;
  donors: number;
  deadline: string;
  body: string[];
  program: string;
}

export interface TeamMember {
  name: string;
  role: string;
  group: "Founders" | "Leadership" | "Board of Trustees" | "Advisors";
  bio: string;
  linkedin?: string;
}

export interface EventItem {
  slug: string;
  title: string;
  summary: string;
  image: string;
  start: string;
  end: string;
  venue: string;
  address: string;
  body: string[];
  registerUrl?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "Education" | "Health" | "Women Empowerment" | "Environment" | "Giving" | "Volunteering";
  tags: string[];
  author: string;
  date: string;
  image: string;
  /** Markdown-lite body: paragraphs, "## " headings, "- " bullet lists. */
  body: string;
}

export interface Faq {
  group: "Donations" | "Tax & 80G" | "Volunteering" | "General";
  question: string;
  answer: string;
}

export interface Partner {
  name: string;
  type: "CSR" | "Foundation" | "Government" | "Community";
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

export interface Report {
  year: string;
  title: string;
  file: string;
  kind: "Annual Report" | "Audited Financials" | "Certificate" | "Policy";
}

export interface Job {
  slug: string;
  title: string;
  location: string;
  type: "Full-time" | "Part-time" | "Fellowship" | "Internship";
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface GalleryItem {
  image: string;
  album: "Education" | "Health" | "Community" | "Events" | "Environment";
  caption: string;
}

export interface PressItem {
  outlet: string;
  title: string;
  date: string;
  url: string;
}
