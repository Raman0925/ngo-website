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
  /**
   * For local images only: widths available as `${src}-${w}.webp`
   * (e.g. src "/media/field/plantation-drive-01" + 640 → "/media/field/plantation-drive-01-640.webp").
   */
  widths?: readonly number[];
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
  /** Show the number in short form, e.g. 2700 → "2.7K". */
  compact?: boolean;
  label: string;
}

export type CauseArea = Exclude<WorkTopic, "Community">;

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
  /** Slug of the related program, if any. */
  program?: string;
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
  /** Slug of the related program, if any. */
  program?: string;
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
  category:
    "Education" | "Health" | "Women Empowerment" | "Environment" | "Giving" | "Volunteering";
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

/* ------------------------- Press & social video content ------------------------ */

/** Themes used to tag real field work (press clippings and Instagram reels). */
export type WorkTopic =
  "Health" | "Environment" | "Cleanliness" | "Road Safety" | "Animal Care" | "Community";

/**
 * A locally hosted, pre-optimised image. Files live at `${base}-${w}.webp` for every
 * width in `widths` (see CONTENT_GUIDE.md → "Adding newspaper clippings").
 */
export interface LocalImage {
  base: string;
  widths: readonly number[];
  /** Intrinsic size of the largest variant — used to reserve layout space (no CLS). */
  width: number;
  height: number;
}

export interface PressClipping {
  slug: string;
  outlet: "Dainik Bhaskar" | "Punjab Kesari" | "Amar Ujala" | "Haribhoomi";
  edition?: string;
  /** ISO date the clipping was published. */
  date: string;
  /** Headline as printed (Hindi). */
  headline: string;
  /** English translation of the headline. */
  title: string;
  summary: string;
  topic: WorkTopic;
  image: LocalImage;
  /** Where the clipping was shared (our Instagram post), if it was. */
  sourceUrl?: string;
  /** Show on the staging site only, not the live site (see src/lib/env.ts). */
  stagingOnly?: boolean;
}

export type MilestoneStatus = "done" | "current" | "upcoming";

export interface ProjectMilestone {
  label: string;
  /** When it happened or is due, as shown to visitors (e.g. "November 2026", "By July 2027"). */
  when: string;
  detail: string;
  status: MilestoneStatus;
}

export interface ProjectUpdate {
  /** "YYYY-MM-DD", or "YYYY-MM" when only the month is known. Newest first. */
  date: string;
  title: string;
  body: string;
  /** Slug of a press clipping about this update, if any. */
  clipping?: string;
}

export interface Project {
  slug: string;
  name: string;
  /** Link to the project page in the "Our Work" menu. */
  nav?: { label: string; description: string };
  /** One short line on where the work stands, e.g. "Planting under way". */
  status: string;
  /** Short summary used on the home page. */
  summary: string;
  /** Search-result title and description (keep the title under ~45 characters). */
  seo: { title: string; description: string };
  /** Slug of the program this project belongs to (used in the breadcrumb). */
  program?: string;
  /** One or two sentences under the project page title. */
  intro: string;
  /** Longer-term outcome, in plain words. */
  outcome: string;
  /** Total budget in rupees. */
  budget: number;
  trees: number;
  areaAcres: number;
  /** ISO date by which the first phase should be complete. */
  phaseOneBy: string;
  /** Expected CO₂ absorbed per year once the trees are grown, in tonnes (estimated range). */
  co2TonnesPerYear: { min: number; max: number };
  /** Slug of the press clipping that reported the project. */
  clipping: string;
  /** Saplings planted so far. `asOf` is a "YYYY-MM-DD" date. */
  planted: { count: number; atLeast: boolean; asOf: string };
  location: { label: string; address: string; mapsUrl: string };
  /** "The idea" — short paragraphs. */
  idea: string[];
  benefits: { icon: "air" | "shade" | "wildlife" | "soil"; title: string; text: string }[];
  plantGroups: {
    icon: "tall" | "fruit" | "other";
    name: string;
    examples: string[];
    text: string;
  }[];
  milestones: ProjectMilestone[];
  updates: ProjectUpdate[];
  faqs: { question: string; answer: string }[];
  /** Show on the staging site only, not the live site (see src/lib/env.ts). */
  stagingOnly?: boolean;
}

/** An Instagram reel showing our work. Cover lives at /media/reels/<id>.webp. */
export interface WorkVideo {
  /** Instagram shortcode, e.g. "Dc8Wyy3OjPD". */
  id: string;
  title: string;
  topic: WorkTopic;
  /** Shown on the home page "Watch our work" strip. */
  featured?: boolean;
  /**
   * Instagram allows this reel to play inside other websites. Reels that use licensed
   * film music are blocked by Instagram outside its app — leave this unset for those.
   */
  embeddable?: boolean;
  /** Optional YouTube (Shorts) copy. When set, the video plays inline from YouTube. */
  youtubeId?: string;
}
