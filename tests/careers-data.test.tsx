import { beforeEach, describe, expect, it, vi } from "vitest";
import { jobs as staticJobs } from "~/content/misc";
import { listPublishedJobs } from "~/features/careers/api";
import { jobFromRow, safeApplyUrl, STATIC_JOBS } from "~/features/careers/jobs";
import { getSupabase } from "~/lib/supabase/client";
import type { JobRow } from "~/lib/supabase/database.types";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));

const row: JobRow = {
  id: "job-1",
  title: "Teacher",
  location: "Rohtak",
  type: "Part-time",
  summary: "Teach evening classes for children.",
  responsibilities: ["Teach", "Mentor"],
  requirements: ["Patience"],
  apply_url: "https://forms.example.org/x",
  published: true,
  created_by: null,
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

beforeEach(() => {
  vi.mocked(getSupabase).mockReset();
});

describe("listPublishedJobs", () => {
  it("loads only published jobs, newest first", async () => {
    const query = fakeQuery({ data: [row], error: null });
    const client = fakeClient({ query });
    vi.mocked(getSupabase).mockReturnValue(asSupabase(client));
    await expect(listPublishedJobs()).resolves.toEqual([row]);
    expect(client.from).toHaveBeenCalledWith("jobs");
    expect(query.calls).toEqual([
      ["select", "*"],
      ["eq", "published", true],
      ["order", "created_at", { ascending: false }],
    ]);
  });

  it("returns an empty list when there is no data", async () => {
    vi.mocked(getSupabase).mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: null, error: null }) })),
    );
    await expect(listPublishedJobs()).resolves.toEqual([]);
  });

  it("returns an empty list when Supabase isn't set up", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    await expect(listPublishedJobs()).resolves.toEqual([]);
  });

  it("throws the Supabase error", async () => {
    const error = { message: "boom" };
    vi.mocked(getSupabase).mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: null, error }) })),
    );
    await expect(listPublishedJobs()).rejects.toBe(error);
  });
});

describe("jobFromRow", () => {
  it("maps a database job to what the page renders", () => {
    expect(jobFromRow(row)).toEqual({
      slug: "job-1",
      title: "Teacher",
      location: "Rohtak",
      type: "Part-time",
      summary: "Teach evening classes for children.",
      responsibilities: ["Teach", "Mentor"],
      requirements: ["Patience"],
      applyUrl: "https://forms.example.org/x",
    });
  });

  it("drops an apply link that isn't https or mailto", () => {
    expect(jobFromRow({ ...row, apply_url: "http://example.org" }).applyUrl).toBeNull();
  });
});

describe("safeApplyUrl", () => {
  it.each([
    ["https://example.org/apply", "https://example.org/apply"],
    ["mailto:jobs@example.org", "mailto:jobs@example.org"],
    [" https://example.org ", "https://example.org"],
    ["javascript:alert(1)", null],
    ["http://example.org", null],
    ["", null],
    [null, null],
  ])("%o → %o", (input, expected) => {
    expect(safeApplyUrl(input)).toBe(expected);
  });
});

describe("STATIC_JOBS", () => {
  it("is the site's own list, with no special apply links", () => {
    expect(STATIC_JOBS.map((j) => j.title)).toEqual(staticJobs.map((j) => j.title));
    expect(STATIC_JOBS.every((j) => j.applyUrl === null)).toBe(true);
  });
});
