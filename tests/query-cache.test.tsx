import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSaveJob } from "~/features/admin/jobs/queries";
import { saveJob } from "~/features/admin/jobs/api";
import { ForgetPrivateDataOnSignOut } from "~/features/auth/forget-on-sign-out";
import { useAuth, type AuthStatus } from "~/features/auth/use-auth";
import { queryKeys } from "~/lib/query/keys";
import type { JobRow } from "~/lib/supabase/database.types";
import { act, render, renderHook } from "./support/render";

vi.mock("~/features/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("~/features/admin/jobs/api", () => ({ saveJob: vi.fn() }));

const signedIn = (status: AuthStatus) =>
  vi.mocked(useAuth).mockReturnValue({
    status,
    user: null,
    role: null,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
  });

beforeEach(() => vi.clearAllMocks());

describe("ForgetPrivateDataOnSignOut", () => {
  it("clears the cache when a signed-in person signs out", () => {
    signedIn("signed-in");
    const { queryClient, rerender } = render(<ForgetPrivateDataOnSignOut />);
    queryClient.setQueryData(queryKeys.staff.all, [{ email: "a@example.org" }]);

    signedIn("signed-out");
    rerender(<ForgetPrivateDataOnSignOut />);
    expect(queryClient.getQueryData(queryKeys.staff.all)).toBeUndefined();
  });

  it("keeps the cache for visitors who were never signed in", () => {
    signedIn("signed-out");
    const { queryClient, rerender } = render(<ForgetPrivateDataOnSignOut />);
    queryClient.setQueryData(queryKeys.jobs.published(), []);
    rerender(<ForgetPrivateDataOnSignOut />);
    expect(queryClient.getQueryData(queryKeys.jobs.published())).toEqual([]);
  });
});

describe("saving from the staff area", () => {
  it("updates the staff list and marks the public page out of date", async () => {
    const job = { id: "j1", title: "Field coordinator" } as JobRow;
    vi.mocked(saveJob).mockResolvedValue(job);
    const { result, queryClient } = renderHook(() => useSaveJob());
    queryClient.setQueryData(queryKeys.jobs.admin(), []);
    queryClient.setQueryData(queryKeys.jobs.published(), []);

    await act(() => result.current.mutateAsync({ values: { title: job.title } as never }));

    expect(queryClient.getQueryData(queryKeys.jobs.admin())).toEqual([job]);
    expect(queryClient.getQueryState(queryKeys.jobs.published())?.isInvalidated).toBe(true);
  });
});
