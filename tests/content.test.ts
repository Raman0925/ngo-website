import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { posts } from "~/content/blog";
import { campaigns } from "~/content/campaigns";
import { images } from "~/content/images";
import { legalPages } from "~/content/legal";
import { faqs, gallery, jobs, reports } from "~/content/misc";
import { pressClippings } from "~/content/press";
import { programs } from "~/content/programs";
import { flagshipProject, projects } from "~/content/projects";
import { site } from "~/content/site";
import { stories } from "~/content/stories";
import { team } from "~/content/team";

const imageKeys = new Set(Object.keys(images));
const isIsoDate = (s: string) => {
  const d = new Date(s);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(d.getTime()) &&
    d.toISOString().slice(0, 10) === s
  );
};
const isIsoMonth = (s: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case");
const imageKey = z.string().refine(
  (k) => imageKeys.has(k),
  (k) => ({ message: `unknown image key "${k}"` }),
);
const isoDate = z.string().refine((d) => !Number.isNaN(Date.parse(d)), "invalid date");
const schemas = {
  programs: z.array(
    z.object({
      slug,
      title: z.string().min(5),
      summary: z.string().min(20),
      image: imageKey,
      approach: z.array(z.string()).min(1),
      outcomes: z.array(z.object({ title: z.string().min(5), text: z.string().min(20) })).min(1),
      gallery: z.array(imageKey),
      sdgs: z.array(z.number().int().min(1).max(17)),
    }),
  ),
  stories: z.array(
    z.object({
      slug,
      title: z.string(),
      image: imageKey,
      date: isoDate,
      body: z.array(z.string()).min(1),
    }),
  ),
  campaigns: z.array(
    z.object({
      slug,
      image: imageKey,
      goal: z.number().positive(),
      raised: z.number().nonnegative(),
      deadline: isoDate,
    }),
  ),
  posts: z.array(
    z.object({
      slug,
      title: z.string().min(10).max(110),
      description: z.string().min(50).max(200),
      image: imageKey,
      date: isoDate,
      body: z.string().min(500),
      tags: z.array(z.string()).min(1),
    }),
  ),
  team: z.array(z.object({ name: z.string().min(2), role: z.string(), bio: z.string() })),
  faqs: z.array(z.object({ question: z.string().min(5), answer: z.string().min(10) })),
  jobs: z.array(z.object({ slug, title: z.string() })),
  gallery: z.array(z.object({ image: imageKey, caption: z.string().min(2) })),
  reports: z.array(z.object({ file: z.string().startsWith("/"), title: z.string() })),
};

const collections = {
  programs,
  stories,
  campaigns,
  posts,
  team,
  faqs,
  jobs,
  gallery,
  reports,
};

describe("content validation", () => {
  for (const [name, schema] of Object.entries(schemas)) {
    it(`${name} matches its schema`, () => {
      const result = schema.safeParse(collections[name as keyof typeof collections]);
      expect(
        result.success,
        result.success ? "" : JSON.stringify(result.error.issues, null, 2),
      ).toBe(true);
    });
  }

  it.each([
    ["programs", programs],
    ["stories", stories],
    ["campaigns", campaigns],
    ["posts", posts],
    ["jobs", jobs],
  ] as const)("%s have unique slugs", (_, list) => {
    const slugs = list.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("stories and campaigns reference existing programs", () => {
    const programSlugs = new Set(programs.map((p) => p.slug));
    for (const s of stories)
      if (s.program)
        expect(programSlugs.has(s.program), `story ${s.slug} → ${s.program}`).toBe(true);
    for (const c of campaigns)
      if (c.program)
        expect(programSlugs.has(c.program), `campaign ${c.slug} → ${c.program}`).toBe(true);
  });

  it("claims a tax deduction only when the approval number is on file", () => {
    const text = JSON.stringify([faqs, legalPages]);
    if (!site.registration.eightyG) expect(text).not.toMatch(/80G|12A|10B[DE]|50% deduction/);
  });

  it("downloadable documents are real files, not placeholders", () => {
    for (const r of reports) {
      const file = `public${r.file}`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, `${file} looks like a placeholder`).toBeGreaterThan(5_000);
    }
  });

  it("blog authors are team members or the organisation", () => {
    const names = new Set([...team.map((m) => m.name), site.name]);
    for (const p of posts) expect(names.has(p.author), `${p.slug} author ${p.author}`).toBe(true);
  });

  it("flagship project has sane facts and links to a real press clipping", () => {
    const p = flagshipProject;
    expect(p, "flagship project (unit tests see staging-only content)").toBeDefined();
    if (!p) return;
    expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(p.budget).toBeGreaterThan(0);
    expect(p.trees).toBeGreaterThan(0);
    expect(p.co2TonnesPerYear.min).toBeGreaterThan(0);
    expect(p.co2TonnesPerYear.max).toBeGreaterThanOrEqual(p.co2TonnesPerYear.min);
    expect(Number.isNaN(Date.parse(p.phaseOneBy))).toBe(false);
    expect(
      pressClippings.some((c) => c.slug === p.clipping),
      p.clipping,
    ).toBe(true);
    expect(
      campaigns.some((c) => c.slug === p.slug),
      "slug clashes with a campaign",
    ).toBe(false);
  });

  it.each(projects.map((p) => [p.slug, p] as const))("project %s is consistent", (_, p) => {
    expect(p.trees).toBeGreaterThan(0);
    expect(p.planted.count).toBeGreaterThanOrEqual(0);
    expect(p.planted.count).toBeLessThanOrEqual(p.trees);
    expect(isIsoDate(p.planted.asOf), p.planted.asOf).toBe(true);
    expect(isIsoDate(p.phaseOneBy), p.phaseOneBy).toBe(true);
    expect(p.location.mapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    expect(p.seo.title.length, "SEO title (site name is appended)").toBeLessThanOrEqual(45);
    expect(p.seo.description.length).toBeLessThanOrEqual(160);
    if (p.program)
      expect(
        programs.some((x) => x.slug === p.program),
        p.program,
      ).toBe(true);
    for (const u of p.updates) {
      expect(isIsoDate(u.date) || isIsoMonth(u.date), u.date).toBe(true);
      if (u.clipping)
        expect(
          pressClippings.some((c) => c.slug === u.clipping),
          u.clipping,
        ).toBe(true);
    }
    const dates = p.updates.map((u) => u.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    const order = { done: 0, current: 1, upcoming: 2 } as const;
    const ranks = p.milestones.map((m) => order[m.status]);
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
  });

  it("project slugs are unique and don't clash with campaigns", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs)
      expect(
        campaigns.some((c) => c.slug === s),
        s,
      ).toBe(false);
  });

  it("UPI details are well-formed", () => {
    expect(site.bank.upiId).toMatch(/^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i);
    expect(site.bank.upiPayeeName.trim().length).toBeGreaterThan(1);
  });

  it("WhatsApp Community link is a WhatsApp invite", () => {
    expect(site.contact.whatsappCommunityUrl).toMatch(/^https:\/\/chat\.whatsapp\.com\/\w+$/);
  });
});
