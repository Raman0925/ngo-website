import { describe, expect, it } from "vitest";
import { gallery } from "~/content/misc";
import { tileRatio } from "~/features/gallery/tile-ratio";
import { entryKey } from "~/features/gallery/uploaded-photos";

const SHAPES = ["4/3", "3/4", "1/1", "3/2"];

describe("tileRatio", () => {
  it("always gives the same shape for the same photo", () => {
    expect(tileRatio("upload-p1")).toBe(tileRatio("upload-p1"));
    expect(tileRatio("fieldTeam-Team Sahas")).toBe(tileRatio("fieldTeam-Team Sahas"));
  });

  it("only gives the gallery's shapes", () => {
    for (const key of ["", "a", "upload-123", "x".repeat(500)]) {
      expect(SHAPES).toContain(tileRatio(key));
    }
  });

  it("mixes every shape across the built-in photos", () => {
    const shapes = new Set(gallery.map((item) => tileRatio(entryKey(item))));
    expect([...shapes].sort()).toEqual([...SHAPES].sort());
  });
});
