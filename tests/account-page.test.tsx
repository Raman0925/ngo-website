import type { User } from "@supabase/supabase-js";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Account from "~/app/routes/account";
import {
  cancelRegistration,
  listMyRegistrations,
  type MyRegistration,
} from "~/features/account/api";
import type * as AccountApi from "~/features/account/api";
import { useAuth } from "~/features/auth/use-auth";
import { makeDrive } from "./support/fake-supabase";

vi.mock("~/features/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("~/features/account/api", async (importOriginal) => ({
  ...(await importOriginal<typeof AccountApi>()),
  listMyRegistrations: vi.fn(),
  cancelRegistration: vi.fn(),
}));

const mockUseAuth = vi.mocked(useAuth);
const mockList = vi.mocked(listMyRegistrations);
const mockCancel = vi.mocked(cancelRegistration);

const signInWithGoogle = vi.fn();
const signOut = vi.fn();
const asha = {
  id: "user-1",
  email: "asha@example.com",
  user_metadata: { full_name: "Asha Rani" },
} as unknown as User;

function setAuth(state: Partial<ReturnType<typeof useAuth>>) {
  mockUseAuth.mockReturnValue({
    status: "signed-out",
    user: null,
    role: null,
    signInWithGoogle,
    signOut,
    ...state,
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <Account />
    </MemoryRouter>,
  );
}

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
const registration = (id: string, days: number, title: string): MyRegistration => ({
  id,
  party_size: 1,
  created_at: inDays(-30),
  drive: makeDrive({
    id: `drive-${id}`,
    title,
    starts_at: inDays(days),
    ends_at: inDays(days + 0.1),
  }),
});

beforeEach(() => {
  vi.clearAllMocks();
  mockList.mockResolvedValue([]);
});

describe("/account when signed out", () => {
  it("explains the benefits and signs in with Google back to /account", async () => {
    setAuth({ status: "signed-out" });
    renderPage();
    expect(screen.getByText(/filled in for you next time/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(signInWithGoogle).toHaveBeenCalledWith("/account");
  });

  it("says so when Google sign-in can't start", async () => {
    setAuth({ status: "signed-out" });
    signInWithGoogle.mockRejectedValueOnce(new Error("provider disabled"));
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't start Google sign-in. Please try again.",
    );
  });

  it("reminds visitors that an account is optional", () => {
    setAuth({ status: "signed-out" });
    renderPage();
    expect(screen.getByText(/don't need an account/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See upcoming drives" })).toHaveAttribute(
      "href",
      "/events",
    );
  });
});

describe("/account other states", () => {
  it("shows a loading status while checking the session", () => {
    setAuth({ status: "loading" });
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent(/checking your sign-in/i);
  });

  it("shows a friendly message when sign-in isn't available", () => {
    setAuth({ status: "unavailable" });
    renderPage();
    expect(screen.getByText("Sign-in isn't available right now")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /google/i })).not.toBeInTheDocument();
  });
});

describe("/account when signed in", () => {
  it("greets the volunteer and lets them sign out", async () => {
    setAuth({ status: "signed-in", user: asha });
    renderPage();
    expect(screen.getByRole("heading", { name: "Namaste, Asha!" })).toBeInTheDocument();
    expect(screen.getByText("Signed in as asha@example.com")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(signOut).toHaveBeenCalled();
    await screen.findByText(/haven't registered for a drive yet/i);
  });

  it("links staff to the dashboard", async () => {
    setAuth({ status: "signed-in", user: asha, role: "coordinator" });
    renderPage();
    expect(screen.getByRole("link", { name: /staff dashboard/i })).toHaveAttribute(
      "href",
      "/admin",
    );
    await screen.findByText(/haven't registered for a drive yet/i);
  });

  it("doesn't show the dashboard link to volunteers", async () => {
    setAuth({ status: "signed-in", user: asha, role: null });
    renderPage();
    expect(screen.queryByRole("link", { name: /staff dashboard/i })).not.toBeInTheDocument();
    await screen.findByText(/haven't registered for a drive yet/i);
  });

  it("lists upcoming and past drives", async () => {
    setAuth({ status: "signed-in", user: asha });
    mockList.mockResolvedValue([
      registration("r1", 7, "Plantation at Tilyar Lake"),
      registration("r2", -30, "Diwali clean-up"),
    ]);
    renderPage();

    const coming = (await screen.findByRole("heading", { name: "Coming up" })).parentElement!;
    expect(within(coming).getByText("Plantation at Tilyar Lake")).toBeInTheDocument();
    const past = screen.getByRole("heading", { name: "Past drives" }).parentElement!;
    expect(within(past).getByText("Diwali clean-up")).toBeInTheDocument();
    expect(within(past).queryByRole("button", { name: /cancel/i })).not.toBeInTheDocument();
    expect(mockList).toHaveBeenCalledWith("user-1");
  });

  it("asks before cancelling, then removes the registration", async () => {
    setAuth({ status: "signed-in", user: asha });
    mockList.mockResolvedValue([registration("r1", 7, "Plantation at Tilyar Lake")]);
    mockCancel.mockResolvedValue();
    renderPage();
    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: "Cancel registration for Plantation at Tilyar Lake",
      }),
    );
    expect(mockCancel).not.toHaveBeenCalled();
    const yes = screen.getByRole("button", { name: "Yes, cancel" });
    expect(yes).toHaveFocus();

    await user.click(yes);
    expect(mockCancel).toHaveBeenCalledWith("r1");
    expect(
      await screen.findByText("Your registration for Plantation at Tilyar Lake was cancelled."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Coming up" })).not.toBeInTheDocument();
  });

  it("keeps the registration when the volunteer changes their mind", async () => {
    setAuth({ status: "signed-in", user: asha });
    mockList.mockResolvedValue([registration("r1", 7, "Plantation at Tilyar Lake")]);
    renderPage();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: /cancel registration/i }));
    await user.click(screen.getByRole("button", { name: "Keep my spot" }));

    expect(mockCancel).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /cancel registration/i })).toHaveFocus();
  });

  it("explains when a cancellation fails", async () => {
    setAuth({ status: "signed-in", user: asha });
    mockList.mockResolvedValue([registration("r1", 7, "Plantation at Tilyar Lake")]);
    mockCancel.mockRejectedValue(new Error("cancel_not_allowed"));
    renderPage();
    const user = userEvent.setup();

    await user.click(await screen.findByRole("button", { name: /cancel registration/i }));
    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /couldn't cancel this registration/i,
    );
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByRole("button", { name: /cancel registration/i })).toHaveFocus();
    expect(screen.getByText("Plantation at Tilyar Lake")).toBeInTheDocument();
  });

  it("offers a retry when the drives can't be loaded", async () => {
    setAuth({ status: "signed-in", user: asha });
    mockList.mockRejectedValueOnce(new Error("offline"));
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(/haven't registered for a drive yet/i)).toBeInTheDocument();
  });
});
