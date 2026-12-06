import { describe, expect, it } from "vitest";
import { upsertRow, withoutId, withSaved } from "~/lib/query/list-updaters";

const a = { id: "a", title: "First" };
const b = { id: "b", title: "Second" };
const c = { id: "c", title: "Third" };

describe("upsertRow", () => {
  it("replaces an edited row where it is, so it doesn't jump to the top", () => {
    const edited = { id: "b", title: "Second (edited)" };
    expect(upsertRow([a, b, c], edited)).toEqual([a, edited, c]);
  });

  it("puts a new row first", () => {
    const added = { id: "d", title: "New" };
    expect(upsertRow([a, b], added)).toEqual([added, a, b]);
  });

  it("works on an empty list", () => {
    expect(upsertRow([], a)).toEqual([a]);
  });

  it("doesn't change the list it was given", () => {
    const rows = [a, b];
    upsertRow(rows, { id: "a", title: "Changed" });
    upsertRow(rows, c);
    expect(rows).toEqual([a, b]);
  });
});

describe("withSaved / withoutId", () => {
  it("update a cached list", () => {
    const edited = { id: "b", title: "Edited" };
    expect(withSaved(edited)([a, b])).toEqual([a, edited]);
    expect(withoutId("a")([a, b])).toEqual([b]);
  });

  it("leave a list that hasn't loaded yet alone", () => {
    expect(withSaved(a)(undefined)).toBeUndefined();
    expect(withoutId("a")(undefined)).toBeUndefined();
  });
});
