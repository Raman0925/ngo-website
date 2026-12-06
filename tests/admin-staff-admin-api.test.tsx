import { beforeEach, describe, expect, it, vi } from "vitest";
import { addStaffSchema, emptyAddStaffForm } from "~/features/admin/staff/add-staff-schema";
import { addStaff, listStaff, removeStaff, staffError } from "~/features/admin/staff/api";
import { requireSupabase } from "~/lib/supabase/client";
import { asSupabase, fakeClient } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ requireSupabase: vi.fn() }));

/** Point requireSupabase() at a fake client whose rpc() resolves to `result`. */
function useFakeRpc(result: { data?: unknown; error?: unknown }) {
  const client = fakeClient({ rpcResult: { data: null, error: null, ...result } });
  vi.mocked(requireSupabase).mockReturnValue(asSupabase(client));
  return client;
}

beforeEach(() => {
  vi.mocked(requireSupabase).mockReset();
});

describe("staffError", () => {
  it.each([
    [
      "user_not_found",
      "No account with that email yet. Ask them to sign in once with Google on this site, then try again.",
    ],
    ["cannot_change_self", "You can't change your own role."],
    ["not_admin", "Only admins can manage staff."],
  ])("explains the %s code in plain words", (code, expected) => {
    const raw = { code: "P0001", message: code };
    const error = staffError("add staff", raw);
    expect(error.message).toBe(expected);
    expect(error.cause).toBe(raw);
  });

  it("falls back to the general friendly message for other errors", () => {
    expect(staffError("load staff", { message: "Failed to fetch" }).message).toBe(
      "Could not load staff. Check your internet connection and try again.",
    );
  });
});

describe("listStaff", () => {
  it("calls list_staff and returns the rows", async () => {
    const rows = [{ user_id: "u1", email: "a@example.org", role: "admin", created_at: "x" }];
    const client = useFakeRpc({ data: rows });
    await expect(listStaff()).resolves.toEqual(rows);
    expect(client.rpc).toHaveBeenCalledWith("list_staff");
  });

  it("returns an empty list when there is no data", async () => {
    useFakeRpc({ data: null });
    await expect(listStaff()).resolves.toEqual([]);
  });

  it("throws a plain-words error", async () => {
    useFakeRpc({ error: { message: "not_admin" } });
    await expect(listStaff()).rejects.toThrow("Only admins can manage staff.");
  });
});

describe("addStaff", () => {
  it("calls add_staff with the email and role", async () => {
    const client = useFakeRpc({ data: "u2" });
    await addStaff("nina@example.com", "coordinator");
    expect(client.rpc).toHaveBeenCalledWith("add_staff", {
      p_email: "nina@example.com",
      p_role: "coordinator",
    });
  });

  it("explains when the person has no account yet", async () => {
    useFakeRpc({ error: { code: "P0001", message: "user_not_found" } });
    await expect(addStaff("new@example.com", "admin")).rejects.toThrow(
      /No account with that email yet/,
    );
  });

  it("uses the general message for unknown errors", async () => {
    useFakeRpc({ error: { message: "boom" } });
    await expect(addStaff("new@example.com", "admin")).rejects.toThrow(
      "Could not save the staff member. Please try again.",
    );
  });
});

describe("removeStaff", () => {
  it("calls remove_staff with the user id", async () => {
    const client = useFakeRpc({});
    await removeStaff("u3");
    expect(client.rpc).toHaveBeenCalledWith("remove_staff", { p_user_id: "u3" });
  });

  it("explains that you can't remove yourself", async () => {
    useFakeRpc({ error: { message: "cannot_change_self" } });
    await expect(removeStaff("me")).rejects.toThrow("You can't change your own role.");
  });
});

describe("addStaffSchema", () => {
  it("starts as Coordinator with no email", () => {
    expect(emptyAddStaffForm()).toEqual({ email: "", role: "coordinator" });
  });

  it("trims and lower-cases the email", () => {
    expect(addStaffSchema.parse({ email: "  Nina@Example.COM ", role: "admin" })).toEqual({
      email: "nina@example.com",
      role: "admin",
    });
  });

  it.each([
    ["", "Enter their email address"],
    ["   ", "Enter their email address"],
    ["nina", "Enter an email address like name@example.com"],
    ["nina@", "Enter an email address like name@example.com"],
  ])("rejects the email %j", (email, message) => {
    const result = addStaffSchema.safeParse({ email, role: "coordinator" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it("rejects an unknown role", () => {
    const result = addStaffSchema.safeParse({ email: "a@b.co", role: "owner" });
    expect(result.error?.issues[0]?.message).toBe("Pick a role");
  });
});
