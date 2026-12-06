import type { Session, User } from "@supabase/supabase-js";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "~/features/auth/use-auth";
import { getSupabase, type Supabase } from "~/lib/supabase/client";
import { fakeQuery } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
const mockGetSupabase = vi.mocked(getSupabase);

type Result = { data: unknown; error: unknown };
type AuthCallback = (event: string, session: Session | null) => void;

/** A fake client that captures the onAuthStateChange callback so tests can fire events. */
function fakeAuthClient() {
  let callback: AuthCallback = () => {};
  const unsubscribe = vi.fn();
  const client = {
    from: vi.fn(() => fakeQuery({ data: null, error: null })),
    auth: {
      onAuthStateChange: vi.fn((cb: AuthCallback) => {
        callback = cb;
        return { data: { subscription: { unsubscribe } } };
      }),
      signInWithOAuth: vi.fn(async () => ({ data: {}, error: null as unknown })),
      signOut: vi.fn(),
    },
  };
  mockGetSupabase.mockReturnValue(client as unknown as Supabase);
  /** Fire an auth event inside act(). */
  const emit = (event: string, user: User | null) =>
    act(() => callback(event, user ? ({ user } as Session) : null));
  /** The next role lookup answers with `result`. */
  const nextRole = (result: Result | Promise<Result>) =>
    client.from.mockReturnValueOnce(fakeQuery(result));
  return { client, emit, nextRole, unsubscribe };
}

const userA = { id: "user-a", user_metadata: {} } as unknown as User;
const userB = { id: "user-b", user_metadata: {} } as unknown as User;

beforeEach(() => mockGetSupabase.mockReset());

describe("useAuth", () => {
  it("is unavailable when Supabase isn't configured", () => {
    mockGetSupabase.mockReturnValue(null);
    const { result } = renderHook(() => useAuth());
    expect(result.current.status).toBe("unavailable");
  });

  it("is loading until the first auth event, then signed out", async () => {
    const { emit } = fakeAuthClient();
    const { result } = renderHook(() => useAuth());
    expect(result.current.status).toBe("loading");

    await emit("INITIAL_SESSION", null);
    expect(result.current).toMatchObject({ status: "signed-out", user: null, role: null });
  });

  it("signs in with the user's staff role", async () => {
    const { emit, nextRole } = fakeAuthClient();
    nextRole({ data: { role: "admin" }, error: null });
    const { result } = renderHook(() => useAuth());

    await emit("INITIAL_SESSION", userA);
    await waitFor(() => expect(result.current.status).toBe("signed-in"));
    expect(result.current.user).toBe(userA);
    expect(result.current.role).toBe("admin");
  });

  it("looks the role up after the auth callback returns, not inside it", async () => {
    const { client, emit } = fakeAuthClient();
    renderHook(() => useAuth());

    await emit("INITIAL_SESSION", userA);
    expect(client.from).not.toHaveBeenCalled();
    await waitFor(() => expect(client.from).toHaveBeenCalledWith("staff"));
  });

  it("doesn't look the role up again for the same user (e.g. token refresh)", async () => {
    const { client, emit, nextRole } = fakeAuthClient();
    nextRole({ data: { role: "coordinator" }, error: null });
    const { result } = renderHook(() => useAuth());
    await emit("INITIAL_SESSION", userA);
    await waitFor(() => expect(result.current.role).toBe("coordinator"));

    const refreshed = { ...userA, email: "new@example.com" } as User;
    await emit("TOKEN_REFRESHED", refreshed);
    expect(result.current.user).toBe(refreshed);
    expect(result.current.role).toBe("coordinator");
    expect(client.from).toHaveBeenCalledTimes(1);
  });

  it("ignores a slow role lookup for a user who is no longer signed in", async () => {
    const { client, emit, nextRole } = fakeAuthClient();
    let answerA: (r: Result) => void = () => {};
    nextRole(new Promise<Result>((resolve) => (answerA = resolve)));
    nextRole({ data: null, error: null });
    const { result } = renderHook(() => useAuth());

    await emit("INITIAL_SESSION", userA);
    await waitFor(() => expect(client.from).toHaveBeenCalledTimes(1)); // A's lookup is in flight
    await emit("SIGNED_IN", userB);
    await waitFor(() => expect(result.current.user).toBe(userB));

    await act(async () => answerA({ data: { role: "admin" }, error: null }));
    expect(result.current.user).toBe(userB);
    expect(result.current.role).toBeNull();
  });

  it("keeps the known role when a later lookup for the same user fails", async () => {
    const { emit, nextRole } = fakeAuthClient();
    nextRole({ data: { role: "admin" }, error: null });
    nextRole({ data: null, error: { message: "network" } });
    const { result } = renderHook(() => useAuth());

    await emit("INITIAL_SESSION", userA);
    await waitFor(() => expect(result.current.role).toBe("admin"));
    await emit("SIGNED_OUT", null);
    expect(result.current.status).toBe("signed-out");
    await emit("SIGNED_IN", userA);
    await waitFor(() => expect(result.current.status).toBe("signed-in"));
    expect(result.current.role).toBe("admin");
  });

  it("has no role when the very first lookup fails", async () => {
    const { emit, nextRole } = fakeAuthClient();
    nextRole({ data: null, error: { message: "network" } });
    const { result } = renderHook(() => useAuth());

    await emit("INITIAL_SESSION", userA);
    await waitFor(() => expect(result.current.status).toBe("signed-in"));
    expect(result.current.role).toBeNull();
  });

  it("unsubscribes on unmount", () => {
    const { unsubscribe } = fakeAuthClient();
    const { unmount } = renderHook(() => useAuth());
    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it("starts Google sign-in with the return address", async () => {
    const { client } = fakeAuthClient();
    const { result } = renderHook(() => useAuth());
    await result.current.signInWithGoogle("/account");
    expect(client.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/account` },
    });
  });

  it("throws when Google sign-in can't start", async () => {
    const { client } = fakeAuthClient();
    const error = new Error("provider disabled");
    client.auth.signInWithOAuth.mockResolvedValueOnce({ data: {}, error });
    const { result } = renderHook(() => useAuth());
    await expect(result.current.signInWithGoogle("/account")).rejects.toBe(error);
  });
});
