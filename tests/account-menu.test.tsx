import type { User } from "@supabase/supabase-js";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountMenu, MobileAccountLinks } from "~/components/layout/account-menu";
import { useAuth, type AuthStatus } from "~/features/auth/use-auth";
import type { StaffRole } from "~/lib/supabase/database.types";

vi.mock("~/features/auth/use-auth", () => ({ useAuth: vi.fn() }));

const signInWithGoogle = vi.fn(async () => {});
const signOut = vi.fn(async () => {});

const asha = {
  id: "u1",
  email: "asha@example.org",
  user_metadata: {
    full_name: "Asha Rani",
    avatar_url: "https://lh3.googleusercontent.com/a/photo",
  },
} as unknown as User;

function mockAuth(status: AuthStatus, user: User | null = null, role: StaffRole | null = null) {
  vi.mocked(useAuth).mockReturnValue({ status, user, role, signInWithGoogle, signOut });
}

const renderIn = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AccountMenu", () => {
  it("shows nothing when this build has no Supabase", () => {
    mockAuth("unavailable");
    const { container } = renderIn(<AccountMenu />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows no controls while sign-in is checked", () => {
    mockAuth("loading");
    renderIn(<AccountMenu />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("offers Sign in when signed out", () => {
    mockAuth("signed-out");
    renderIn(<AccountMenu />);
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/account");
  });

  it("shows the Google photo when signed in", () => {
    mockAuth("signed-in", asha);
    const { container } = renderIn(<AccountMenu />);
    expect(screen.getByRole("button", { name: "Account menu for Asha Rani" })).toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://lh3.googleusercontent.com/a/photo",
    );
  });

  it("falls back to the first letter when the photo fails to load", () => {
    mockAuth("signed-in", asha);
    const { container } = renderIn(<AccountMenu />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("opens a menu with My drives and Sign out for volunteers", async () => {
    mockAuth("signed-in", asha);
    renderIn(<AccountMenu />);
    const button = screen.getByRole("button", { name: /account menu/i });
    expect(button).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("asha@example.org")).toBeVisible();
    expect(screen.getByRole("link", { name: "My drives" })).toHaveAttribute("href", "/account");
    expect(screen.queryByRole("link", { name: "Admin dashboard" })).not.toBeInTheDocument();
    expect(screen.queryByText("Staff")).not.toBeInTheDocument();
  });

  it("shows the Admin dashboard link to staff", async () => {
    mockAuth("signed-in", asha, "admin");
    renderIn(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: /account menu/i }));
    expect(screen.getByRole("link", { name: "Admin dashboard" })).toHaveAttribute("href", "/admin");
    expect(screen.getByText("Staff")).toBeInTheDocument();
  });

  it("signs out from the menu", async () => {
    mockAuth("signed-in", asha);
    renderIn(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: /account menu/i }));
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("closes on Escape and puts focus back on the button", async () => {
    mockAuth("signed-in", asha);
    renderIn(<AccountMenu />);
    const button = screen.getByRole("button", { name: /account menu/i });
    await userEvent.click(button);
    screen.getByRole("link", { name: "My drives" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes on a click outside", async () => {
    mockAuth("signed-in", asha);
    renderIn(<AccountMenu />);
    const button = screen.getByRole("button", { name: /account menu/i });
    await userEvent.click(button);
    await userEvent.click(document.body);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when a menu link is clicked", async () => {
    mockAuth("signed-in", asha);
    renderIn(<AccountMenu />);
    const button = screen.getByRole("button", { name: /account menu/i });
    await userEvent.click(button);
    await userEvent.click(screen.getByRole("link", { name: "My drives" }));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
});

describe("MobileAccountLinks", () => {
  it("shows nothing without Supabase", () => {
    mockAuth("unavailable");
    const { container } = renderIn(<MobileAccountLinks />);
    expect(container).toBeEmptyDOMElement();
  });

  it("offers Sign in when signed out", () => {
    mockAuth("signed-out");
    renderIn(<MobileAccountLinks />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
  });

  it("shows name, email and staff links when signed in as staff", () => {
    mockAuth("signed-in", asha, "coordinator");
    renderIn(<MobileAccountLinks />);
    expect(screen.getByText("Asha Rani")).toBeInTheDocument();
    expect(screen.getByText("asha@example.org")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My drives" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin dashboard" })).toBeInTheDocument();
  });

  it("hides the staff link from volunteers", () => {
    mockAuth("signed-in", asha);
    renderIn(<MobileAccountLinks />);
    expect(screen.queryByRole("link", { name: "Admin dashboard" })).not.toBeInTheDocument();
  });

  it("signs out", async () => {
    mockAuth("signed-in", asha);
    renderIn(<MobileAccountLinks />);
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });
});
