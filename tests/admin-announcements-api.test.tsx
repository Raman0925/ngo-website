import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteAnnouncement,
  listAnnouncements,
  saveAnnouncement,
} from "~/features/admin/announcements/api";
import { requireSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));

/** Point requireSupabase() at a fake client whose queries resolve to `result`. */
function useFake(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

const values = {
  title: "Plantation drive",
  message: "Join us on Sunday.",
  link_url: null,
  link_label: null,
  ends_at: null,
  published: true,
};

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
});

describe("listAnnouncements", () => {
  it("loads every announcement, newest first", async () => {
    const rows = [{ id: "a1" }, { id: "a2" }];
    const { client, query } = useFake({ data: rows });
    await expect(listAnnouncements()).resolves.toEqual(rows);
    expect(client.from).toHaveBeenCalledWith("announcements");
    expect(query.calls).toEqual([
      ["select", "*"],
      ["order", "created_at", { ascending: false }],
    ]);
  });

  it("returns an empty list when there is no data", async () => {
    useFake({ data: null });
    await expect(listAnnouncements()).resolves.toEqual([]);
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { message: "Failed to fetch" } });
    await expect(listAnnouncements()).rejects.toThrow(
      "Could not load announcements. Check your internet connection and try again.",
    );
  });
});

describe("saveAnnouncement", () => {
  it("inserts a new announcement and returns the saved row", async () => {
    const saved = { id: "new", ...values };
    const { query } = useFake({ data: saved });
    await expect(saveAnnouncement(values)).resolves.toEqual(saved);
    expect(query.calls).toEqual([["insert", values], ["select"], ["single"]]);
  });

  it("updates an existing announcement by id", async () => {
    const { query } = useFake({ data: { id: "a1", ...values } });
    await saveAnnouncement(values, "a1");
    expect(query.calls).toEqual([["update", values], ["eq", "id", "a1"], ["select"], ["single"]]);
  });

  it("explains rejected details in plain words", async () => {
    useFake({ error: { code: "23514", message: 'violates check constraint "announcements_x"' } });
    await expect(saveAnnouncement(values)).rejects.toThrow(
      "Could not save the announcement. Some details aren't allowed. Please check the form and try again.",
    );
  });
});

describe("deleteAnnouncement", () => {
  it("deletes by id", async () => {
    const { query } = useFake({ count: 1 });
    await deleteAnnouncement("a1");
    expect(query.calls).toEqual([
      ["delete", { count: "exact" }],
      ["eq", "id", "a1"],
    ]);
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { code: "42501", message: "permission denied" } });
    await expect(deleteAnnouncement("a1")).rejects.toThrow(
      "Could not delete the announcement. Your account isn't allowed to do this.",
    );
  });

  it("notices when nothing was deleted", async () => {
    useFake({ count: 0 });
    await expect(deleteAnnouncement("a1")).rejects.toThrow(
      "Could not delete the announcement. Please reload the page and try again.",
    );
  });
});
