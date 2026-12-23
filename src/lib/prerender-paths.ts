import { programs } from "../content/programs";
import { stories } from "../content/stories";
import { campaigns } from "../content/campaigns";
import { projects } from "../content/projects";
import { posts } from "../content/blog";

export const staticPaths = [
  "/",
  "/about",
  "/about/team",
  "/transparency",
  "/programs",
  "/programs/safer-roads/sahas-chowk",
  "/impact",
  "/stories",
  "/campaigns",
  "/get-involved",
  "/donate",
  "/donate/thank-you",
  "/volunteer",
  "/partner",
  "/partner/road-safety",
  "/fundraise",
  "/careers",
  "/blog",
  "/events",
  "/account",
  "/admin",
  "/gallery",
  "/media",
  "/faq",
  "/contact",
  "/thank-you",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/safeguarding",
  "/cookies",
  "/accessibility",
  "/404",
];

export const noindexPaths = ["/donate/thank-you", "/thank-you", "/404"];

export function getPrerenderPaths(): string[] {
  return [
    ...staticPaths,
    ...programs.map((p) => `/programs/${p.slug}`),
    ...stories.map((s) => `/stories/${s.slug}`),
    ...campaigns.map((c) => `/campaigns/${c.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];
}
