/**
 * Every URL that gets prerendered to static HTML at build time, and listed in sitemap.xml.
 * Static pages + one entry per content slug. Uses relative imports so it can run in the build config.
 */
import { programs } from "../content/programs";
import { stories } from "../content/stories";
import { campaigns } from "../content/campaigns";
import { projects } from "../content/projects";
import { events } from "../content/misc";
import { posts } from "../content/blog";

export const staticPaths = [
  "/",
  "/about",
  "/about/team",
  "/transparency",
  "/programs",
  "/impact",
  "/stories",
  "/campaigns",
  "/get-involved",
  "/donate",
  "/donate/thank-you",
  "/volunteer",
  "/partner",
  "/fundraise",
  "/careers",
  "/blog",
  "/events",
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

/** Paths that should not appear in the sitemap. */
export const noindexPaths = ["/donate/thank-you", "/thank-you", "/404"];

export function getPrerenderPaths(): string[] {
  return [
    ...staticPaths,
    ...programs.map((p) => `/programs/${p.slug}`),
    ...stories.map((s) => `/stories/${s.slug}`),
    ...campaigns.map((c) => `/campaigns/${c.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];
}
