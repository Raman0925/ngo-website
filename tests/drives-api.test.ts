import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  listPastDrives,
  listUpcomingDrives,
  myLatestRegistration,
  registerForDrive,
  spotsTaken,
} from "~/features/drives/api";
import { requireSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient, fakeQuery, makeDrive } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));
const mockClient = vi.mocked(requireSupabase);

const values = { name: "Asha", phone: "+91 98765 43210", area: "Sector 4", partySize: 2 };

beforeEach(() => mockClient.mockReset());

describe("listUpcomingDrives", () => {
  it("asks for open and cancelled drives that haven't ended, soonest first", async () => {
    const drive = makeDrive();
    const query = fakeQuery({ data: [drive], error: null });
    const client = fakeClient({ query });
    mockClient.mockReturnValue(asSupabase(client));

    const now = new Date("2026-12-06T10:00:00Z");
    await expect(listUpcomingDrives(now)).resolves.toEqual([drive]);

    expect(client.from).toHaveBeenCalledWith("drives");
    expect(query.calls).toContainEqual(["in", "status", ["published", "cancelled"]]);
    expect(query.calls).toContainEqual(["gte", "ends_at", "2026-12-06T10:00:00.000Z"]);
    expect(query.calls).toContainEqual(["order", "starts_at", { ascending: true }]);
  });

  it("throws the Supabase error", async () => {
    const error = { message: "boom" };
    mockClient.mockReturnValue(asSupabase(fakeClient({ query: fakeQuery({ data: null, error }) })));
    await expect(listUpcomingDrives()).rejects.toBe(error);
  });
});

describe("listPastDrives", () => {
  it("asks for the 12 most recent completed drives", async () => {
    const query = fakeQuery({ data: [], error: null });
    mockClient.mockReturnValue(asSupabase(fakeClient({ query })));

    await expect(listPastDrives()).resolves.toEqual([]);
    expect(query.calls).toContainEqual(["eq", "status", "completed"]);
    expect(query.calls).toContainEqual(["order", "starts_at", { ascending: false }]);
    expect(query.calls).toContainEqual(["limit", 12]);
  });
});

describe("spotsTaken", () => {
  it("turns the RPC rows into a lookup by drive id", async () => {
    const client = fakeClient({
      rpcResult: {
        data: [
          { drive_id: "d1", taken: 5 },
          { drive_id: "d2", taken: 1 },
        ],
        error: null,
      },
    });
    mockClient.mockReturnValue(asSupabase(client));

    await expect(spotsTaken(["d1", "d2"])).resolves.toEqual({ d1: 5, d2: 1 });
    expect(client.rpc).toHaveBeenCalledWith("drive_spots_taken", { p_drive_ids: ["d1", "d2"] });
  });

  it("skips the request when there are no drives", async () => {
    const client = fakeClient();
    mockClient.mockReturnValue(asSupabase(client));
    await expect(spotsTaken([])).resolves.toEqual({});
    expect(client.rpc).not.toHaveBeenCalled();
  });

  it("throws the Supabase error", async () => {
    const error = { message: "nope" };
    mockClient.mockReturnValue(asSupabase(fakeClient({ rpcResult: { data: null, error } })));
    await expect(spotsTaken(["d1"])).rejects.toBe(error);
  });
});

describe("registerForDrive", () => {
  it("calls register_for_drive with the visitor's details and returns the id", async () => {
    const client = fakeClient({ rpcResult: { data: "reg-1", error: null } });
    mockClient.mockReturnValue(asSupabase(client));

    await expect(registerForDrive("d1", values)).resolves.toBe("reg-1");
    expect(client.rpc).toHaveBeenCalledWith("register_for_drive", {
      p_drive_id: "d1",
      p_name: "Asha",
      p_phone: "9876543210",
      p_area: "Sector 4",
      p_party_size: 2,
    });
  });

  it("throws the database error so the form can explain it", async () => {
    const error = { message: "drive_full" };
    mockClient.mockReturnValue(asSupabase(fakeClient({ rpcResult: { data: null, error } })));
    await expect(registerForDrive("d1", values)).rejects.toBe(error);
  });
});

describe("myLatestRegistration", () => {
  it("returns the volunteer's last saved details", async () => {
    const query = fakeQuery({
      data: { name: "Asha", phone: "9876543210", area: null },
      error: null,
    });
    const client = fakeClient({ query });
    mockClient.mockReturnValue(asSupabase(client));

    await expect(myLatestRegistration("user-1")).resolves.toEqual({
      name: "Asha",
      phone: "9876543210",
      area: "",
    });
    expect(client.from).toHaveBeenCalledWith("registrations");
    expect(query.calls).toContainEqual(["eq", "user_id", "user-1"]);
    expect(query.calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });

  it("returns null when they haven't registered before", async () => {
    mockClient.mockReturnValue(
      asSupabase(fakeClient({ query: fakeQuery({ data: null, error: null }) })),
    );
    await expect(myLatestRegistration("user-1")).resolves.toBeNull();
  });
});
