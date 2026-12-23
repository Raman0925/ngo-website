import type { GalleryAlbum, JobType, TeamGroup } from "~/lib/supabase/database.types";

export interface ImageAsset {
  id: string;
  src: string;
  alt: string;
  credit: string;
  license: "Unsplash License" | "AI-generated" | "Own photography" | "CC0";
  sourceUrl: string;
  width: number;
  height: number;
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
  compact?: boolean;
  label: string;
}

export type CauseArea = Exclude<WorkTopic, "Community">;

export interface ProgramOutcome {
  title: string;
  text: string;
}

export interface Program {
  slug: string;
  title: string;
  cause: CauseArea;
  summary: string;
  image: string;
  problem: string;
  approach: string[];
  locations: string[];
  outcomes: ProgramOutcome[];
  gallery: string[];
  sdgs: number[];
}

export interface Story {
  slug: string;
  title: string;
  name: string;
  location: string;
  program?: string;
  excerpt: string;
  image: string;
  date: string;
  body: string[];
  quote?: string;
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
  program?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  group: TeamGroup;
  bio: string;
  linkedin?: string;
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
  type: JobType;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface GalleryItem {
  image: string;
  album: GalleryAlbum;
  caption: string;
}

export type WorkTopic =
  "Health" | "Environment" | "Cleanliness" | "Road Safety" | "Animal Care" | "Community";

export interface LocalImage {
  base: string;
  widths: readonly number[];
  width: number;
  height: number;
}

export interface PressClipping {
  slug: string;
  outlet: "Dainik Bhaskar" | "Punjab Kesari" | "Amar Ujala" | "Haribhoomi";
  edition?: string;
  date: string;
  headline: string;
  title: string;
  summary: string;
  topic: WorkTopic;
  image: LocalImage;
  sourceUrl?: string;
  stagingOnly?: boolean;
}

export type MilestoneStatus = "done" | "current" | "upcoming";

export interface ProjectMilestone {
  label: string;
  when: string;
  detail: string;
  status: MilestoneStatus;
}

export interface ProjectUpdate {
  date: string;
  title: string;
  body: string;
  clipping?: string;
}

export interface Project {
  slug: string;
  name: string;
  nav?: { label: string; description: string };
  status: string;
  summary: string;
  seo: { title: string; description: string };
  program?: string;
  intro: string;
  outcome: string;
  budget: number;
  trees: number;
  areaAcres: number;
  phaseOneBy: string;
  co2TonnesPerYear: { min: number; max: number };
  clipping: string;
  planted: { count: number; atLeast: boolean; asOf: string };
  location: { label: string; address: string; mapsUrl: string };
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
  stagingOnly?: boolean;
}

export interface WorkVideo {
  id: string;
  title: string;
  topic: WorkTopic;
  featured?: boolean;
  embeddable?: boolean;
  youtubeId?: string;
}
