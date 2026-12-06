import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cancelRegistration,
  listMyRegistrations,
  splitByDate,
  type MyRegistration,
} from "~/features/account/api";
import { requireSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient, fakeQuery, makeDrive } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));
const mockClient = vi.mocked(requireSupabase);

const registration = (id: string, startsAt: string | null): MyRegistration => ({
  id,
  party_size: 1,
  created_at: "2026-11-01T00:00:00Z",
  drive: startsAt
    ? makeDrive({
        id: `drive-${id}`,
        starts_at: startsAt,
        ends_at: new Date(Date.parse(startsAt) + 2 * 3600_000).toISOString(),
      })
    : null,
});

beforeEach(() => mockClient.mockReset());

describe("listMyRegistrations", () => {
  it("loads the user's own registrations with their drive", async () => {
    const rows = [registration("a", "2026-10-01T01:30:00Z")];
    const query = fakeQuery({ data: rows, error: null });
    const client = fakeClient({ query });
    mockClient.mockReturnValue(asSupabase(client));

    await expect(listMyRegistrations("user-1")).resolves.toEqual(rows);
    expect(client.from).toHaveBeenCalledWith("registrations");
    expect(query.calls).toContainEqual(["select", "id, party_size, created_at, drive:drives(*)"]);
    expect(query.calls).toContainEqual(["eq", "user_id", "user-1"]);
  });

  it("throws the Supabase error", async () => {
    const error = { message: "boom" };
    mockClient.mockReturnValue(asSupabase(fakeClient({ query: fakeQuery({ data: null, error }) })));
    await expect(listMyRegistrations("user-1")).rejects.toBe(error);
  });
});

describe("cancelRegistration", () => {
  it("deletes the registration by id", async () => {
    const query = fakeQuery({ data: [{ id: "r1" }], error: null });
    const client = fakeClient({ query });
    mockClient.mockReturnValue(asSupabase(client));

    await expect(cancelRegistration("r1")).resolves.toBeUndefined();
    expect(query.calls).toContainEqual(["delete"]);
    expect(query.calls).toContainEqual(["eq", "id", "r1"]);
  });

  it("fails when the database deleted nothing (the drive already started)", async () => {
    mockClient.mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: [], error: null }) })),
    );
    await expect(cancelRegistration("r1")).rejects.toThrow("cancel_not_allowed");
  });
});

describe("splitByDate", () => {
  const now = new Date("2026-12-06T00:00:00Z");

  it("puts future drives in upcoming (soonest first) and the rest in past (latest first)", () => {
    const later = registration("later", "2026-12-27T01:30:00Z");
    const soon = registration("soon", "2026-12-13T01:30:00Z");
    const old = registration("old", "2026-09-01T01:30:00Z");
    const recent = registration("recent", "2026-11-01T01:30:00Z");
    const { upcoming, past } = splitByDate([old, later, recent, soon], now);
    expect(upcoming.map((r) => r.id)).toEqual(["soon", "later"]);
    expect(past.map((r) => r.id)).toEqual(["recent", "old"]);
  });

  it("treats registrations whose drive is hidden as past", () => {
    const { upcoming, past } = splitByDate([registration("hidden", null)], now);
    expect(upcoming).toEqual([]);
    expect(past.map((r) => r.id)).toEqual(["hidden"]);
  });
});
