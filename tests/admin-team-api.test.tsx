import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteTeamMember, listTeamMembers, saveTeamMember } from "~/features/admin/team/api";
import { requireSupabase } from "~/lib/supabase/client";
import type { TeamMemberInsert, TeamMemberRow } from "~/lib/supabase/database.types";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));

/** Point requireSupabase() at a fake client whose queries resolve to `result`. */
function useFake(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

const values: TeamMemberInsert = {
  name: "Sunita Devi",
  role: "Program Lead",
  team_group: "Leadership",
  bio: null,
  linkedin: null,
  sort_order: 100,
  published: true,
  photo_path: "team/a.jpg",
};
const row = { id: "m1", ...values } as TeamMemberRow;

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
});

describe("listTeamMembers", () => {
  it("loads everyone in display order", async () => {
    const { client, query } = useFake({ data: [row] });
    await expect(listTeamMembers()).resolves.toEqual([row]);
    expect(client.from).toHaveBeenCalledWith("team_members");
    expect(query.calls).toEqual([
      ["select", "*"],
      ["order", "sort_order", { ascending: true }],
      ["order", "name", { ascending: true }],
    ]);
  });

  it("returns an empty list when there's no data", async () => {
    useFake({ data: null });
    await expect(listTeamMembers()).resolves.toEqual([]);
  });

  it("explains a failure in plain words", async () => {
    useFake({ error: { message: "Failed to fetch" } });
    await expect(listTeamMembers()).rejects.toThrow(
      "Could not load the team. Check your internet connection and try again.",
    );
  });
});

describe("saveTeamMember", () => {
  it("inserts a new person and returns the saved row", async () => {
    const { query } = useFake({ data: row });
    await expect(saveTeamMember(values)).resolves.toEqual(row);
    expect(query.calls).toEqual([["insert", values], ["select"], ["single"]]);
  });

  it("updates an existing person by id", async () => {
    const { query } = useFake({ data: row });
    await saveTeamMember(values, "m1");
    expect(query.calls).toEqual([["update", values], ["eq", "id", "m1"], ["select"], ["single"]]);
  });

  it("explains a check-constraint error", async () => {
    useFake({ error: { code: "23514", message: "violates check constraint" } });
    await expect(saveTeamMember(values)).rejects.toThrow(
      "Could not save this person. Some details aren't allowed.",
    );
  });
});

describe("deleteTeamMember", () => {
  it("deletes the person by id", async () => {
    const { query } = useFake({ count: 1 });
    await deleteTeamMember("m1");
    expect(query.calls).toEqual([
      ["delete", { count: "exact" }],
      ["eq", "id", "m1"],
    ]);
  });

  it("fails when nothing was deleted", async () => {
    useFake({ count: 0 });
    await expect(deleteTeamMember("m1")).rejects.toThrow("Could not delete this person.");
  });

  it("explains a database error", async () => {
    useFake({ error: { code: "42501", message: "permission denied" } });
    await expect(deleteTeamMember("m1")).rejects.toThrow("Your account isn't allowed to do this.");
  });
});
