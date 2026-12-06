import { vi } from "vitest";
import type { Supabase } from "~/lib/supabase/client";
import type { Drive, Registration } from "~/lib/supabase/database.types";

type Result = { data: unknown; error: unknown; count?: number | null };

/**
 * A chainable stand-in for a Supabase query (`from(...).select().eq()...`).
 * Every call is recorded in `calls`; awaiting it resolves to `result` (a value or a promise).
 */
export function fakeQuery(result: Result | Promise<Result>) {
  const calls: [string, ...unknown[]][] = [];
  const query: Record<string, unknown> = {
    calls,
    then: (resolve: (r: Result) => unknown, reject: (e: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  const methods = ["select", "in", "eq", "gte", "order", "limit", "maybeSingle", "single"];
  for (const method of [...methods, "insert", "update", "delete"]) {
    query[method] = (...args: unknown[]) => {
      calls.push([method, ...args]);
      return query;
    };
  }
  return query as typeof query & { calls: [string, ...unknown[]][] };
}

/** A fake client whose `from()` returns `query` and whose `rpc()` resolves to `rpcResult`. */
export function fakeClient({
  query = fakeQuery({ data: [], error: null }),
  rpcResult = { data: null, error: null } as Result,
} = {}) {
  return {
    from: vi.fn(() => query),
    rpc: vi.fn(() => Promise.resolve(rpcResult)),
  };
}

export const asSupabase = (fake: ReturnType<typeof fakeClient>) => fake as unknown as Supabase;

/** A published drive next week; override any field. */
export function makeDrive(overrides: Partial<Drive> = {}): Drive {
  return {
    id: "d1",
    title: "Sunday plantation at Tilyar Lake",
    activity: "plantation",
    starts_at: "2099-12-13T01:30:00Z",
    ends_at: "2099-12-13T03:30:00Z",
    place: "Tilyar Lake",
    address: "Delhi Road, Rohtak",
    maps_url: null,
    meeting_point: "Main gate",
    what_to_bring: "Water bottle and a cap",
    description: null,
    capacity: null,
    status: "published",
    attended_count: null,
    saplings_planted: null,
    result_summary: null,
    created_by: null,
    created_at: "2099-12-01T00:00:00Z",
    updated_at: "2099-12-01T00:00:00Z",
    ...overrides,
  };
}

/** One registration (a single person, attendance not marked yet); override any field. */
export function makeRegistration(overrides: Partial<Registration> = {}): Registration {
  return {
    id: "reg-1",
    drive_id: "drive-1",
    user_id: null,
    name: "Asha Verma",
    phone: "9876543210",
    area: "Sector 7",
    party_size: 1,
    attended: null,
    created_at: "2026-12-05T10:15:00+00:00",
    ...overrides,
  };
}
