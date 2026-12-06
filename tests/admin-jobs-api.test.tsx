import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteJob, listAllJobs, saveJob } from "~/features/admin/jobs/api";
import { requireSupabase } from "~/lib/supabase/client";
import type { JobInsert, JobRow } from "~/lib/supabase/database.types";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));

/** Point requireSupabase() at a fake client whose queries resolve to `result`. */
function useFake(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

const values: JobInsert = {
  title: "Teacher",
  location: "Rohtak",
  type: "Part-time",
  summary: "Teach evening classes.",
  responsibilities: ["Teach"],
  requirements: [],
  apply_url: null,
  published: true,
};
const row = { id: "j1", ...values } as JobRow;

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
});

describe("listAllJobs", () => {
  it("loads every job, newest first", async () => {
    const { client, query } = useFake({ data: [row] });
    await expect(listAllJobs()).resolves.toEqual([row]);
    expect(client.from).toHaveBeenCalledWith("jobs");
    expect(query.calls).toEqual([
      ["select", "*"],
      ["order", "created_at", { ascending: false }],
    ]);
  });

  it("returns an empty list when there's no data", async () => {
    useFake({ data: null });
    await expect(listAllJobs()).resolves.toEqual([]);
  });

  it("explains a failure in plain words", async () => {
    useFake({ error: { message: "Failed to fetch" } });
    await expect(listAllJobs()).rejects.toThrow(
      "Could not load jobs. Check your internet connection and try again.",
    );
  });
});

describe("saveJob", () => {
  it("inserts a new job and returns the saved row", async () => {
    const { query } = useFake({ data: row });
    await expect(saveJob(values)).resolves.toEqual(row);
    expect(query.calls).toEqual([["insert", values], ["select"], ["single"]]);
  });

  it("updates an existing job by id", async () => {
    const { query } = useFake({ data: row });
    await saveJob(values, "j1");
    expect(query.calls).toEqual([["update", values], ["eq", "id", "j1"], ["select"], ["single"]]);
  });

  it("explains a permissions error", async () => {
    useFake({ error: { code: "42501", message: "permission denied" } });
    await expect(saveJob(values)).rejects.toThrow(
      "Could not save the job. Your account isn't allowed to do this.",
    );
  });
});

describe("deleteJob", () => {
  it("deletes the job by id", async () => {
    const { query } = useFake({ count: 1 });
    await deleteJob("j1");
    expect(query.calls).toEqual([
      ["delete", { count: "exact" }],
      ["eq", "id", "j1"],
    ]);
  });

  it("fails when nothing was deleted", async () => {
    useFake({ count: 0 });
    await expect(deleteJob("j1")).rejects.toThrow("Could not delete the job.");
  });

  it("explains a database error", async () => {
    useFake({ error: { message: "boom" } });
    await expect(deleteJob("j1")).rejects.toThrow("Could not delete the job. Please try again.");
  });
});
