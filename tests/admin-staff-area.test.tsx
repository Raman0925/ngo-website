import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { StaffSession } from "~/features/admin/access-gate";
import { StaffArea } from "~/features/admin/staff-area";
import type { StaffRole } from "~/lib/supabase/database.types";

// Each section loads its own data; here we only care about the frame around them.
vi.mock("~/features/admin/dashboard", () => ({ Dashboard: () => <p>Drives section</p> }));
vi.mock("~/features/admin/announcements/announcements-admin", () => ({
  AnnouncementsAdmin: () => <p>Announcements section</p>,
}));
vi.mock("~/features/admin/jobs/jobs-admin", () => ({
  JobsAdmin: () => (
    <label>
      Jobs section <input />
    </label>
  ),
}));
vi.mock("~/features/admin/team/team-admin", () => ({ TeamAdmin: () => <p>Team section</p> }));
vi.mock("~/features/admin/gallery/gallery-admin", () => ({
  GalleryAdmin: () => <p>Gallery section</p>,
}));
vi.mock("~/features/admin/staff/staff-admin", () => ({ StaffAdmin: () => <p>Staff section</p> }));

function renderArea(role: StaffRole, url = "/admin") {
  const session: StaffSession = { role, email: "asha@example.org", signOut: vi.fn(async () => {}) };
  render(
    <MemoryRouter initialEntries={[url]}>
      <StaffArea session={session} />
    </MemoryRouter>,
  );
  return session;
}

describe("StaffArea", () => {
  it("shows who is signed in and lets them sign out", async () => {
    const session = renderArea("coordinator");
    expect(screen.getByText("asha@example.org")).toBeInTheDocument();
    expect(screen.getByText(/Coordinator/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(session.signOut).toHaveBeenCalledOnce();
  });

  it("opens on Drives and switches tabs", async () => {
    renderArea("coordinator");
    expect(screen.getByText("Drives section")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Jobs" }));
    expect(screen.getByText("Jobs section")).toBeVisible();
    expect(screen.getByText("Drives section")).not.toBeVisible();
  });

  it("only loads a tab once it is opened", () => {
    renderArea("coordinator");
    expect(screen.queryByText("Team section")).not.toBeInTheDocument();
  });

  it("keeps a half-filled form when switching tabs and back", async () => {
    renderArea("coordinator", "/admin?section=jobs");
    await userEvent.type(screen.getByRole("textbox", { name: "Jobs section" }), "Field lead");
    await userEvent.click(screen.getByRole("tab", { name: "Team" }));
    await userEvent.click(screen.getByRole("tab", { name: "Jobs" }));
    expect(screen.getByRole("textbox", { name: "Jobs section" })).toHaveValue("Field lead");
  });

  it("opens the tab named in the URL", () => {
    renderArea("coordinator", "/admin?section=gallery");
    expect(screen.getByRole("tab", { name: "Gallery" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Gallery section")).toBeInTheDocument();
  });

  it("shows the Staff tab to admins only", () => {
    renderArea("coordinator", "/admin?section=staff");
    expect(screen.queryByRole("tab", { name: "Staff" })).not.toBeInTheDocument();
    // A coordinator asking for the staff tab lands on Drives instead.
    expect(screen.getByText("Drives section")).toBeInTheDocument();
  });

  it("lets admins manage staff", async () => {
    renderArea("admin");
    await userEvent.click(screen.getByRole("tab", { name: "Staff" }));
    expect(screen.getByText("Staff section")).toBeInTheDocument();
  });
});
