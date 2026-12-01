import { describe, expect, it } from "vitest";
import { z } from "zod";
import { posts } from "~/content/blog";
import { campaigns } from "~/content/campaigns";
import { images } from "~/content/images";
import { events, faqs, fundUtilisation, gallery, jobs, reports } from "~/content/misc";
import { pressClippings } from "~/content/press";
import { programs } from "~/content/programs";
import { flagshipProject } from "~/content/projects";
import { site } from "~/content/site";
import { stories } from "~/content/stories";
import { team } from "~/content/team";

const imageKeys = new Set(Object.keys(images));
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case");
const imageKey = z.string().refine(
  (k) => imageKeys.has(k),
  (k) => ({ message: `unknown image key "${k}"` }),
);
const isoDate = z.string().refine((d) => !Number.isNaN(Date.parse(d)), "invalid date");
const stat = z.object({
  value: z.number().nonnegative(),
  suffix: z.string().optional(),
  label: z.string().min(1),
});

const schemas = {
  programs: z.array(
    z.object({
      slug,
      title: z.string().min(5),
      summary: z.string().min(20),
      image: imageKey,
      approach: z.array(z.string()).min(1),
      outcomes: z.array(stat).min(1),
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
  events: z.array(
    z.object({
      slug,
      image: imageKey,
      start: isoDate,
      end: isoDate,
      registerUrl: z.string().url().optional(),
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
  team: z.array(z.object({ name: z.string().min(2), role: z.string(), bio: z.string().min(10) })),
  faqs: z.array(z.object({ question: z.string().min(5), answer: z.string().min(10) })),
  jobs: z.array(z.object({ slug, title: z.string() })),
  gallery: z.array(z.object({ image: imageKey, caption: z.string().min(2) })),
  reports: z.array(z.object({ file: z.string().startsWith("/"), title: z.string() })),
};

const collections = {
  programs,
  stories,
  campaigns,
  events,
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
    ["events", events],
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

  it("events end after they start", () => {
    for (const e of events) expect(Date.parse(e.end)).toBeGreaterThan(Date.parse(e.start));
  });

  it("fund utilisation sums to 100%", () => {
    expect(fundUtilisation.reduce((sum, f) => sum + f.value, 0)).toBe(100);
  });

  it("blog authors are team members", () => {
    const names = new Set(team.map((m) => m.name));
    for (const p of posts) expect(names.has(p.author), `${p.slug} author ${p.author}`).toBe(true);
  });

  it("flagship project has sane facts and links to a real press clipping", () => {
    const p = flagshipProject;
    expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(p.budget).toBeGreaterThan(0);
    expect(p.trees).toBeGreaterThan(0);
    expect(p.co2TonnesPerYear).toBeGreaterThan(0);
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

  it("UPI details are well-formed", () => {
    expect(site.bank.upiId).toMatch(/^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i);
    expect(site.bank.upiPayeeName.trim().length).toBeGreaterThan(1);
  });
});
