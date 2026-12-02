import { afterEach, describe, expect, it, vi } from "vitest";

/** Load the content modules fresh, as a build for the given site would see them. */
async function contentFor(env: "production" | "staging") {
  vi.stubEnv("VITE_SITE_ENV", env);
  vi.resetModules();
  const [{ projects, flagshipProject }, { pressClippings }, { mainNav, footerLinks }] =
    await Promise.all([
      import("~/content/projects"),
      import("~/content/press"),
      import("~/content/site"),
    ]);
  const navHrefs = [
    ...mainNav.flatMap((g) => [g.href, ...g.children.map((c) => c.href)]),
    ...footerLinks.flatMap((g) => g.links.map((l) => l.href)),
  ];
  return { projects, flagshipProject, pressClippings, navHrefs };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("staging-only content", () => {
  it("shows on staging", async () => {
    const s = await contentFor("staging");
    expect(s.projects.some((p) => p.stagingOnly)).toBe(true);
    expect(s.pressClippings.some((c) => c.stagingOnly)).toBe(true);
  });

  it("is left out of the live site, with nothing linking to it", async () => {
    const staging = await contentFor("staging");
    const hiddenProjects = staging.projects.filter((p) => p.stagingOnly).map((p) => p.slug);
    const hiddenClippings = staging.pressClippings.filter((c) => c.stagingOnly).map((c) => c.slug);

    const prod = await contentFor("production");
    expect(prod.projects.filter((p) => p.stagingOnly)).toEqual([]);
    expect(prod.pressClippings.filter((c) => c.stagingOnly)).toEqual([]);
    if (prod.flagshipProject) expect(hiddenProjects).not.toContain(prod.flagshipProject.slug);
    for (const slug of hiddenProjects)
      expect(prod.navHrefs, `nav links to /projects/${slug}`).not.toContain(`/projects/${slug}`);
    // Live projects mustn't point at a clipping that only exists on staging.
    for (const p of prod.projects) {
      expect(hiddenClippings).not.toContain(p.clipping);
      for (const u of p.updates) if (u.clipping) expect(hiddenClippings).not.toContain(u.clipping);
    }
  });
});
