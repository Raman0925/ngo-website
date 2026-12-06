import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteDrive,
  friendlyError,
  listAllDrives,
  listRegistrations,
  saveDrive,
  setAttended,
} from "~/features/admin/api";
import { requireSupabase } from "~/lib/supabase/client";
import { makeDrive, makeRegistration } from "./support/admin-fixtures";
import { asSupabase, fakeClient, fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));

/** Point requireSupabase() at a fake client whose queries resolve to `result`. */
function useFake(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const query = fakeQuery({ data: null, error: null, ...result });
  const client = fakeClient({ query });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return { client, query };
}

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
});

describe("friendlyError", () => {
  it.each([
    [{ message: "TypeError: Failed to fetch" }, "Check your internet connection and try again."],
    [{ message: "NetworkError when attempting to fetch resource." }, "Check your internet"],
    [{ message: "Load failed" }, "Check your internet"],
    [{ code: "42501", message: "permission denied for table drives" }, "isn't allowed"],
    [{ message: 'new row violates row-level security policy for table "drives"' }, "isn't allowed"],
    [
      { code: "23514", message: 'violates check constraint "drives_title_check"' },
      "check the form",
    ],
    [{ message: "something odd" }, "Please try again."],
  ])("explains %o in plain words", (error, expected) => {
    expect(friendlyError("save the drive", error).message).toContain(expected);
  });

  it("names the action and keeps database wording off the screen", () => {
    const error = friendlyError("save the drive", {
      code: "23514",
      message: 'violates check constraint "drives_title_check"',
    });
    expect(error.message).toMatch(/^Could not save the drive\. /);
    expect(error.message).not.toContain("drives_title_check");
  });

  it("keeps the raw error as the cause, for the browser console", () => {
    const raw = { message: "boom" };
    expect(friendlyError("load drives", raw).cause).toBe(raw);
  });
});

describe("listAllDrives", () => {
  it("loads every drive, newest first", async () => {
    const drives = [makeDrive()];
    const { client, query } = useFake({ data: drives });
    await expect(listAllDrives()).resolves.toEqual(drives);
    expect(client.from).toHaveBeenCalledWith("drives");
    expect(query.calls).toContainEqual(["order", "starts_at", { ascending: false }]);
  });

  it("returns an empty list when there's no data", async () => {
    useFake({ data: null });
    await expect(listAllDrives()).resolves.toEqual([]);
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { message: "TypeError: Failed to fetch" } });
    await expect(listAllDrives()).rejects.toThrow(
      "Could not load drives. Check your internet connection and try again.",
    );
  });
});

describe("saveDrive", () => {
  const values = {
    title: "New",
    activity: "cleanup",
    starts_at: "a",
    ends_at: "b",
    place: "Park",
  } as const;

  it("inserts a new drive and returns the saved row", async () => {
    const saved = makeDrive({ id: "new-id" });
    const { query } = useFake({ data: saved });
    await expect(saveDrive(values)).resolves.toEqual(saved);
    expect(query.calls).toContainEqual(["insert", values]);
    expect(query.calls.some(([method]) => method === "update")).toBe(false);
  });

  it("updates only the drive with the given id", async () => {
    const { query } = useFake({ data: makeDrive() });
    await saveDrive(values, "drive-1");
    expect(query.calls).toContainEqual(["update", values]);
    expect(query.calls).toContainEqual(["eq", "id", "drive-1"]);
    expect(query.calls.some(([method]) => method === "insert")).toBe(false);
  });

  it("explains a failed database check in plain words", async () => {
    useFake({ error: { code: "23514", message: 'violates check constraint "x"' } });
    await expect(saveDrive(values)).rejects.toThrow(
      "Could not save the drive. Some details aren't allowed.",
    );
  });
});

describe("deleteDrive", () => {
  it("deletes only the drive with the given id", async () => {
    const { query } = useFake({ count: 1 });
    await expect(deleteDrive("drive-1")).resolves.toBeUndefined();
    expect(query.calls).toContainEqual(["delete", { count: "exact" }]);
    expect(query.calls).toContainEqual(["eq", "id", "drive-1"]);
  });

  it("explains when row-level security deleted nothing (not an admin)", async () => {
    useFake({ count: 0 });
    await expect(deleteDrive("drive-1")).rejects.toThrow("Only admins can delete drives.");
  });

  it("explains a permission error", async () => {
    useFake({ error: { code: "42501", message: "permission denied for table drives" } });
    await expect(deleteDrive("drive-1")).rejects.toThrow(
      "Could not delete the drive. Your account isn't allowed to do this.",
    );
  });
});

describe("listRegistrations", () => {
  it("loads one drive's registrations in sign-up order", async () => {
    const rows = [makeRegistration()];
    const { client, query } = useFake({ data: rows });
    await expect(listRegistrations("drive-1")).resolves.toEqual(rows);
    expect(client.from).toHaveBeenCalledWith("registrations");
    expect(query.calls).toContainEqual(["eq", "drive_id", "drive-1"]);
    expect(query.calls).toContainEqual(["order", "created_at", { ascending: true }]);
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { message: "boom" } });
    await expect(listRegistrations("drive-1")).rejects.toThrow(
      "Could not load registrations. Please try again.",
    );
  });
});

describe("setAttended", () => {
  it("updates only the attended column of one registration", async () => {
    const { query } = useFake({ count: 1 });
    await setAttended("reg-1", true);
    expect(query.calls).toContainEqual(["update", { attended: true }, { count: "exact" }]);
    expect(query.calls).toContainEqual(["eq", "id", "reg-1"]);
  });

  it("can untick attendance", async () => {
    const { query } = useFake({ count: 1 });
    await setAttended("reg-1", false);
    expect(query.calls).toContainEqual(["update", { attended: false }, { count: "exact" }]);
  });

  it("fails when no row was updated", async () => {
    useFake({ count: 0 });
    await expect(setAttended("reg-1", true)).rejects.toThrow("Could not update attendance.");
  });

  it("throws a plain-words error", async () => {
    useFake({ error: { message: "Failed to fetch" } });
    await expect(setAttended("reg-1", true)).rejects.toThrow(
      "Could not update attendance. Check your internet connection and try again.",
    );
  });
});
