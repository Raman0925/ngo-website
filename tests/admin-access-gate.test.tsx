import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { User } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccessGate } from "~/features/admin/access-gate";
import { useAuth, type AuthStatus } from "~/features/auth/use-auth";
import type { StaffRole } from "~/lib/supabase/database.types";

vi.mock("~/features/auth/use-auth", () => ({ useAuth: vi.fn() }));

const signInWithGoogle = vi.fn(async () => {});
const signOut = vi.fn(async () => {});

function mockAuth(status: AuthStatus, role: StaffRole | null = null) {
  const user = status === "signed-in" ? ({ id: "u1", email: "asha@example.org" } as User) : null;
  vi.mocked(useAuth).mockReturnValue({ status, user, role, signInWithGoogle, signOut });
}

const renderGate = () =>
  render(
    <AccessGate>
      {(session) => (
        <p>
          Dashboard for {session.email} as {session.role}
        </p>
      )}
    </AccessGate>,
  );

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AccessGate", () => {
  it("says it is checking while auth loads", () => {
    mockAuth("loading");
    renderGate();
    expect(screen.getByRole("status")).toHaveTextContent("Checking your sign-in…");
    expect(screen.queryByText(/Dashboard for/)).not.toBeInTheDocument();
  });

  it("explains when Supabase isn't configured", () => {
    mockAuth("unavailable");
    renderGate();
    expect(
      screen.getByRole("heading", { name: "Admin isn't set up on this site" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("asks signed-out visitors to sign in with Google and returns them to /admin", async () => {
    mockAuth("signed-out");
    renderGate();
    expect(screen.getByRole("heading", { name: "Staff sign-in" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(signInWithGoogle).toHaveBeenCalledWith("/admin");
  });

  it("says so when Google sign-in can't start", async () => {
    mockAuth("signed-out");
    signInWithGoogle.mockRejectedValueOnce(new Error("provider is not enabled"));
    renderGate();
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("couldn't start Google sign-in");
  });

  it("tells signed-in volunteers they don't have staff access, and lets them sign out", async () => {
    mockAuth("signed-in", null);
    renderGate();
    expect(
      screen.getByText(/Your account doesn't have staff access yet. Ask an admin to add you./),
    ).toBeInTheDocument();
    expect(screen.getByText("asha@example.org")).toBeInTheDocument();
    expect(screen.queryByText(/Dashboard for/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it.each(["admin", "coordinator"] as const)("shows the dashboard to a %s", (role) => {
    mockAuth("signed-in", role);
    renderGate();
    expect(screen.getByText(`Dashboard for asha@example.org as ${role}`)).toBeInTheDocument();
  });
});
