import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { images } from "~/content/images";
import { pressClippings } from "~/content/press";
import { workVideos } from "~/content/videos";

const publicFile = (url: string) => resolve(__dirname, "../public", url.replace(/^\//, ""));

describe("press clippings", () => {
  it("have unique kebab-case slugs and valid dates, newest first", () => {
    const slugs = pressClippings.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of pressClippings) {
      expect(c.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(Number.isNaN(Date.parse(c.date))).toBe(false);
    }
    const dates = pressClippings.map((c) => c.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("every image variant exists in /public", () => {
    for (const c of pressClippings) {
      expect(c.image.widths.length).toBeGreaterThan(0);
      for (const w of c.image.widths)
        expect(existsSync(publicFile(`${c.image.base}-${w}.webp`)), `${c.slug} @${w}`).toBe(true);
    }
  });
});

describe("work videos", () => {
  it("have unique Instagram shortcodes with a cover image", () => {
    const ids = workVideos.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const v of workVideos) {
      expect(v.id).toMatch(/^[A-Za-z0-9_-]{6,20}$/);
      expect(existsSync(publicFile(`/media/reels/${v.id}.webp`)), v.id).toBe(true);
    }
  });

  it("has at least one featured video for the home page", () => {
    expect(workVideos.some((v) => v.featured)).toBe(true);
  });
});

describe("local images in the registry", () => {
  it("have every declared width on disk", () => {
    for (const img of Object.values(images)) {
      if (!img.widths) continue;
      for (const w of img.widths)
        expect(existsSync(publicFile(`${img.src}-${w}.webp`)), `${img.id} @${w}`).toBe(true);
    }
  });
});

describe("brand assets", () => {
  it("logo, mark and icons exist", () => {
    for (const f of [
      "/brand/sahas-logo.png",
      "/brand/sahas-logo.webp",
      "/brand/sahas-mark.webp",
      "/brand/sahas-mark.png",
      "/favicon.ico",
      "/favicon/icon-512.png",
    ])
      expect(existsSync(publicFile(f)), f).toBe(true);
  });
});
