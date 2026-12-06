import { beforeEach, describe, expect, it, vi } from "vitest";
import { team as staticTeam } from "~/content/team";
import { listPublishedTeam } from "~/features/team/api";
import {
  groupMembers,
  memberFromRow,
  sortMembers,
  STATIC_TEAM,
  TEAM_GROUPS,
} from "~/features/team/members";
import { getSupabase } from "~/lib/supabase/client";
import type { TeamMemberRow } from "~/lib/supabase/database.types";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/lib/supabase/media", () => ({
  mediaUrl: (path: string) => `https://cdn.test/media/${path}`,
}));

const row: TeamMemberRow = {
  id: "m1",
  name: "Sunita Devi",
  role: "Program Lead",
  team_group: "Leadership",
  bio: null,
  photo_path: null,
  linkedin: null,
  sort_order: 100,
  published: true,
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

beforeEach(() => {
  vi.mocked(getSupabase).mockReset();
});

describe("listPublishedTeam", () => {
  it("loads only published people", async () => {
    const query = fakeQuery({ data: [row], error: null });
    const client = fakeClient({ query });
    vi.mocked(getSupabase).mockReturnValue(asSupabase(client));
    await expect(listPublishedTeam()).resolves.toEqual([row]);
    expect(client.from).toHaveBeenCalledWith("team_members");
    // No order: the page sorts with sortMembers.
    expect(query.calls).toEqual([
      ["select", "*"],
      ["eq", "published", true],
    ]);
  });

  it("returns an empty list when there is no data", async () => {
    vi.mocked(getSupabase).mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: null, error: null }) })),
    );
    await expect(listPublishedTeam()).resolves.toEqual([]);
  });

  it("returns an empty list when Supabase isn't set up", async () => {
    vi.mocked(getSupabase).mockReturnValue(null);
    await expect(listPublishedTeam()).resolves.toEqual([]);
  });

  it("throws the Supabase error", async () => {
    const error = { message: "boom" };
    vi.mocked(getSupabase).mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: null, error }) })),
    );
    await expect(listPublishedTeam()).rejects.toBe(error);
  });
});

describe("memberFromRow", () => {
  it("maps a row without photo, bio or LinkedIn", () => {
    expect(memberFromRow(row)).toEqual({
      key: "m1",
      name: "Sunita Devi",
      role: "Program Lead",
      group: "Leadership",
      bio: "",
    });
  });

  it("adds the photo URL and LinkedIn link when set", () => {
    const card = memberFromRow({
      ...row,
      photo_path: "team/a.jpg",
      linkedin: "https://www.linkedin.com/in/x",
    });
    expect(card.photoUrl).toBe("https://cdn.test/media/team/a.jpg");
    expect(card.linkedin).toBe("https://www.linkedin.com/in/x");
  });

  it("ignores a LinkedIn value that isn't an https link", () => {
    expect(memberFromRow({ ...row, linkedin: "javascript:alert(1)" }).linkedin).toBeUndefined();
  });
});

describe("sortMembers", () => {
  it("orders by sort_order, then name, without changing the input", () => {
    const input = [
      { name: "Zoya", sort_order: 1 },
      { name: "Amit", sort_order: 2 },
      { name: "Bela", sort_order: 1 },
    ];
    expect(sortMembers(input).map((m) => m.name)).toEqual(["Bela", "Zoya", "Amit"]);
    expect(input[0]!.name).toBe("Zoya");
  });
});

describe("groupMembers", () => {
  it("follows the page's group order and skips empty groups", () => {
    const groups = groupMembers(
      [
        { group: "Volunteers" as const, name: "v" },
        { group: "Founders" as const, name: "f1" },
        { group: "Founders" as const, name: "f2" },
      ],
      (m) => m.group,
    );
    expect(groups.map((g) => g.group)).toEqual(["Founders", "Volunteers"]);
    expect(groups[0]!.members.map((m) => m.name)).toEqual(["f1", "f2"]);
  });

  it("reads the group with the given function, e.g. a database row's team_group", () => {
    const groups = groupMembers(
      [
        { team_group: "Advisors" as const, name: "a" },
        { team_group: "Leadership" as const, name: "l" },
      ],
      (m) => m.team_group,
    );
    expect(groups.map((g) => g.group)).toEqual(["Leadership", "Advisors"]);
  });

  it("lists every group in the agreed order", () => {
    expect(TEAM_GROUPS).toEqual([
      "Founders",
      "Leadership",
      "Board of Trustees",
      "Advisors",
      "Volunteers",
    ]);
  });
});

describe("STATIC_TEAM", () => {
  it("is the site's own team, without photos", () => {
    expect(STATIC_TEAM.map((m) => m.name)).toEqual(staticTeam.map((m) => m.name));
    expect(STATIC_TEAM.some((m) => m.photoUrl)).toBe(false);
  });
});
