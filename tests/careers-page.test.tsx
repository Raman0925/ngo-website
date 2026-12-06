import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Careers from "~/app/routes/careers";
import { jobs as staticJobs } from "~/content/misc";
import { listPublishedJobs } from "~/features/careers/api";
import { getSupabase, type Supabase } from "~/lib/supabase/client";
import type { JobRow } from "~/lib/supabase/database.types";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/features/careers/api", () => ({ listPublishedJobs: vi.fn() }));

const mockGetSupabase = vi.mocked(getSupabase);
const mockList = vi.mocked(listPublishedJobs);

function makeJob(overrides: Partial<JobRow> = {}): JobRow {
  return {
    id: "job-1",
    title: "Field Coordinator – Health",
    location: "Rohtak",
    type: "Volunteer",
    summary: "Help run monthly health camps in villages around Rohtak.",
    responsibilities: ["Plan camps with ASHA workers.", "Keep simple records."],
    requirements: ["Fluent in Hindi."],
    apply_url: null,
    published: true,
    created_by: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <Careers />
    </MemoryRouter>,
  );
}

const positionsHeading = () => screen.getByRole("heading", { name: /^Open positions/ });
const staticTitle = staticJobs[0]!.title;

beforeEach(() => {
  vi.clearAllMocks();
  mockGetSupabase.mockReturnValue({} as Supabase);
  mockList.mockResolvedValue([]);
});

describe("/careers: the site's own roles (fallback)", () => {
  it("shows the site's roles while the database is loading", () => {
    mockList.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(positionsHeading()).toHaveTextContent(`Open positions (${staticJobs.length})`);
    for (const job of staticJobs) expect(screen.getByText(job.title)).toBeInTheDocument();
  });

  it("keeps the site's roles when Supabase isn't configured, without calling the API", async () => {
    mockGetSupabase.mockReturnValue(null);
    renderPage();
    expect(screen.getByText(staticTitle)).toBeInTheDocument();
    await Promise.resolve();
    expect(mockList).not.toHaveBeenCalled();
  });

  it("keeps the site's roles when no jobs are published yet", async () => {
    renderPage();
    await waitFor(() => expect(mockList).toHaveBeenCalled());
    expect(positionsHeading()).toHaveTextContent(`(${staticJobs.length})`);
    expect(screen.getByText(staticTitle)).toBeInTheDocument();
  });

  it("keeps the site's roles when loading fails", async () => {
    mockList.mockRejectedValue(new Error("offline"));
    renderPage();
    await waitFor(() => expect(mockList).toHaveBeenCalled());
    await Promise.resolve();
    expect(screen.getByText(staticTitle)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("offers WhatsApp and email for a role", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: new RegExp(staticTitle) }));
    expect(screen.getByRole("link", { name: /Apply on WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining("wa.me"),
    );
    expect(screen.getByRole("link", { name: /Apply by Email/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:/),
    );
  });
});

describe("/careers: jobs published from /admin", () => {
  it("shows only the published jobs once there is at least one", async () => {
    mockList.mockResolvedValue([
      makeJob(),
      makeJob({ id: "job-2", title: "Design Fellow", type: "Fellowship" }),
    ]);
    renderPage();
    expect(await screen.findByText("Field Coordinator – Health")).toBeInTheDocument();
    expect(screen.getByText("Design Fellow")).toBeInTheDocument();
    expect(screen.queryByText(staticTitle)).not.toBeInTheDocument();
    expect(positionsHeading()).toHaveTextContent("Open positions (2)");
    expect(screen.getByText("Volunteer")).toBeInTheDocument();
    expect(screen.getAllByText("Rohtak")).toHaveLength(2);
  });

  it("shows the summary, responsibilities and requirements, with the usual apply buttons", async () => {
    mockList.mockResolvedValue([makeJob()]);
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("button", { name: /Field Coordinator/ }));
    expect(screen.getByText(/Help run monthly health camps/)).toBeInTheDocument();
    expect(screen.getByText("Plan camps with ASHA workers.")).toBeInTheDocument();
    expect(screen.getByText("Fluent in Hindi.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Apply on WhatsApp/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Apply for/ })).not.toBeInTheDocument();
  });

  it("leaves out an empty list's heading", async () => {
    mockList.mockResolvedValue([makeJob({ responsibilities: [], requirements: ["Kind."] })]);
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("button", { name: /Field Coordinator/ }));
    expect(screen.queryByRole("heading", { name: "Responsibilities" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Requirements" })).toBeInTheDocument();
  });

  it("links Apply to the job's own web form, in a new tab", async () => {
    mockList.mockResolvedValue([makeJob({ apply_url: "https://forms.example.org/apply" })]);
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("button", { name: /Field Coordinator/ }));
    const link = screen.getByRole("link", { name: /^Apply for Field Coordinator/ });
    expect(link).toHaveAttribute("href", "https://forms.example.org/apply");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAccessibleName(/opens in a new tab/);
    expect(screen.queryByRole("link", { name: /WhatsApp/ })).not.toBeInTheDocument();
  });

  it("links Apply to the job's email address", async () => {
    mockList.mockResolvedValue([makeJob({ apply_url: "mailto:jobs@example.org" })]);
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("button", { name: /Field Coordinator/ }));
    const link = screen.getByRole("link", { name: /^Apply for Field Coordinator.* by email/ });
    expect(link).toHaveAttribute("href", "mailto:jobs@example.org");
    expect(link).not.toHaveAttribute("target");
    expect(screen.getByText("Please attach your CV to the email.")).toBeInTheDocument();
  });

  it("never turns an unsafe link into an Apply button", async () => {
    mockList.mockResolvedValue([makeJob({ apply_url: "javascript:alert(1)" })]);
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole("button", { name: /Field Coordinator/ }));
    expect(screen.queryByRole("link", { name: /^Apply for/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Apply on WhatsApp/ })).toBeInTheDocument();
  });
});
