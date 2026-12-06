import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TeamPage from "~/app/routes/team";
import { team as staticTeam } from "~/content/team";
import { listPublishedTeam } from "~/features/team/api";
import { getSupabase, type Supabase } from "~/lib/supabase/client";
import type { TeamMemberRow } from "~/lib/supabase/database.types";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/lib/supabase/media", () => ({
  mediaUrl: (path: string) => `https://cdn.test/media/${path}`,
}));
vi.mock("~/features/team/api", () => ({ listPublishedTeam: vi.fn() }));

// Cards fade in on scroll; jsdom has no IntersectionObserver.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const mockGetSupabase = vi.mocked(getSupabase);
const mockList = vi.mocked(listPublishedTeam);

function makeMember(overrides: Partial<TeamMemberRow> = {}): TeamMemberRow {
  return {
    id: "m1",
    name: "Sunita Devi",
    role: "Program Lead",
    team_group: "Leadership",
    bio: "Runs our learning centres.",
    photo_path: null,
    linkedin: null,
    sort_order: 100,
    published: true,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <TeamPage />
    </MemoryRouter>,
  );
}

/** Section headings (level 2) in page order, without the closing call to action. */
const groupHeadings = () =>
  screen
    .getAllByRole("heading", { level: 2 })
    .map((h) => h.textContent)
    .filter((t) => t !== "Want to work with us?");

/** Names (level 3 headings) in page order. */
const names = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

const firstStatic = staticTeam[0]!.name;

beforeEach(() => {
  vi.clearAllMocks();
  mockGetSupabase.mockReturnValue({} as Supabase);
  mockList.mockResolvedValue([]);
});

describe("/about/team: the site's own team (fallback)", () => {
  it("shows the site's team, grouped, while the database is loading", () => {
    mockList.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(groupHeadings()).toEqual(["Founders", "Leadership", "Board of Trustees", "Advisors"]);
    expect(names()).toEqual(staticTeam.map((m) => m.name));
  });

  it("keeps the site's team when Supabase isn't configured, without calling the API", () => {
    mockGetSupabase.mockReturnValue(null);
    renderPage();
    expect(screen.getByRole("heading", { name: firstStatic })).toBeInTheDocument();
    expect(mockList).not.toHaveBeenCalled();
  });

  it("keeps the site's team when no one is published yet", async () => {
    renderPage();
    await waitFor(() => expect(mockList).toHaveBeenCalled());
    expect(names()).toEqual(staticTeam.map((m) => m.name));
  });

  it("keeps the site's team when loading fails", async () => {
    mockList.mockRejectedValue(new Error("offline"));
    renderPage();
    await waitFor(() => expect(mockList).toHaveBeenCalled());
    await Promise.resolve();
    expect(screen.getByRole("heading", { name: firstStatic })).toBeInTheDocument();
  });

  it("shows initials instead of photos", () => {
    renderPage();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getAllByText("RS")[0]).toBeInTheDocument();
  });
});

describe("/about/team: people published from /admin", () => {
  it("shows only database people once there is at least one", async () => {
    mockList.mockResolvedValue([makeMember()]);
    renderPage();
    expect(await screen.findByRole("heading", { name: "Sunita Devi" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: firstStatic })).not.toBeInTheDocument();
    expect(groupHeadings()).toEqual(["Leadership"]);
    expect(screen.getByText("Program Lead")).toBeInTheDocument();
    expect(screen.getByText("Runs our learning centres.")).toBeInTheDocument();
  });

  it("groups in page order (Volunteers last), skipping empty groups", async () => {
    mockList.mockResolvedValue([
      makeMember({ id: "v", name: "Vol", team_group: "Volunteers" }),
      makeMember({ id: "a", name: "Adv", team_group: "Advisors" }),
      makeMember({ id: "f", name: "Fou", team_group: "Founders" }),
    ]);
    renderPage();
    await screen.findByRole("heading", { name: "Vol" });
    expect(groupHeadings()).toEqual(["Founders", "Advisors", "Volunteers"]);
  });

  it("sorts each group by order number, then by name", async () => {
    mockList.mockResolvedValue([
      makeMember({ id: "1", name: "Zoya", sort_order: 100 }),
      makeMember({ id: "2", name: "Amit", sort_order: 100 }),
      makeMember({ id: "3", name: "Meena", sort_order: 5 }),
    ]);
    renderPage();
    await screen.findByRole("heading", { name: "Zoya" });
    expect(names()).toEqual(["Meena", "Amit", "Zoya"]);
  });

  it("shows the photo with the person's name as alt text", async () => {
    mockList.mockResolvedValue([makeMember({ photo_path: "team/abc.jpg" })]);
    renderPage();
    const photo = await screen.findByRole("img", { name: "Sunita Devi" });
    expect(photo).toHaveAttribute("src", "https://cdn.test/media/team/abc.jpg");
  });

  it("shows initials when the person has no photo", async () => {
    mockList.mockResolvedValue([makeMember()]);
    renderPage();
    const card = (await screen.findByRole("heading", { name: "Sunita Devi" })).closest("li")!;
    expect(within(card).queryByRole("img")).not.toBeInTheDocument();
    expect(within(card).getByText("SD")).toBeInTheDocument();
  });

  it("links to LinkedIn when set, and not otherwise", async () => {
    mockList.mockResolvedValue([
      makeMember({ linkedin: "https://www.linkedin.com/in/sunita" }),
      makeMember({ id: "m2", name: "Ravi Kumar" }),
    ]);
    renderPage();
    const link = await screen.findByRole("link", { name: /Sunita Devi on LinkedIn/ });
    expect(link).toHaveAttribute("href", "https://www.linkedin.com/in/sunita");
    expect(screen.queryByRole("link", { name: /Ravi Kumar on LinkedIn/ })).not.toBeInTheDocument();
  });
});
