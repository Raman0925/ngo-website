import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Events from "~/app/routes/events";
import { listPastDrives, listUpcomingDrives, spotsTaken } from "~/features/drives/api";
import { getSupabase, type Supabase } from "~/lib/supabase/client";
import { makeDrive } from "./support/fake-supabase";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/features/auth/use-auth", () => ({
  useAuth: () => ({ status: "signed-out", user: null, role: null }),
}));
vi.mock("~/features/drives/api", () => ({
  listUpcomingDrives: vi.fn(),
  listPastDrives: vi.fn(),
  spotsTaken: vi.fn(),
  registerForDrive: vi.fn(),
  myLatestRegistration: vi.fn(),
}));

const mockGetSupabase = vi.mocked(getSupabase);
const mockUpcoming = vi.mocked(listUpcomingDrives);
const mockPast = vi.mocked(listPastDrives);
const mockSpots = vi.mocked(spotsTaken);

// The page's call-to-action band animates on scroll; jsdom has no IntersectionObserver.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

function renderPage() {
  return render(
    <MemoryRouter>
      <Events />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetSupabase.mockReturnValue({} as Supabase);
  mockUpcoming.mockResolvedValue([]);
  mockPast.mockResolvedValue([]);
  mockSpots.mockResolvedValue({});
});

describe("/events page", () => {
  it("has a single page heading about volunteer drives", async () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Volunteer drives");
    await screen.findByText("No drives scheduled yet");
  });

  it("shows the fallback without calling the API when Supabase isn't configured", async () => {
    mockGetSupabase.mockReturnValue(null);
    renderPage();
    expect(await screen.findByText("Drive schedule coming soon")).toBeInTheDocument();
    expect(mockUpcoming).not.toHaveBeenCalled();
  });

  it("without a backend, shows one WhatsApp button and doesn't promise registration", async () => {
    mockGetSupabase.mockReturnValue(null);
    renderPage();
    await screen.findByText("Drive schedule coming soon");
    expect(
      screen.getAllByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toHaveLength(1);
    expect(screen.queryByText(/register in a minute/i)).not.toBeInTheDocument();
  });

  it("lists upcoming drives with spots left, counting only drives with a limit", async () => {
    mockUpcoming.mockResolvedValue([
      makeDrive({ id: "a", title: "Plantation", capacity: 30 }),
      makeDrive({ id: "b", title: "Clean-up", activity: "cleanup", capacity: null }),
    ]);
    mockSpots.mockResolvedValue({ a: 10 });
    renderPage();

    expect(await screen.findByRole("article", { name: "Plantation" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Clean-up" })).toBeInTheDocument();
    expect(screen.getByText("20 spots left")).toBeInTheDocument();
    expect(mockSpots).toHaveBeenCalledWith(["a"]);
  });

  it("still lists drives if the spot count fails", async () => {
    mockUpcoming.mockResolvedValue([makeDrive({ title: "Plantation", capacity: 30 })]);
    mockSpots.mockRejectedValue(new Error("rpc failed"));
    renderPage();
    expect(await screen.findByRole("article", { name: "Plantation" })).toBeInTheDocument();
    expect(screen.getByText("30 spots left")).toBeInTheDocument();
  });

  it("shows past drives and their results", async () => {
    mockPast.mockResolvedValue([
      makeDrive({ id: "p", status: "completed", title: "Diwali clean-up", attended_count: 35 }),
    ]);
    renderPage();
    const past = await screen.findByRole("region", { name: "Past drives" });
    expect(within(past).getByText("Diwali clean-up")).toBeInTheDocument();
    expect(within(past).getByText("35")).toBeInTheDocument();
  });

  it("hides the past drives section when there are none", async () => {
    renderPage();
    await screen.findByText("No drives scheduled yet");
    expect(screen.queryByRole("region", { name: "Past drives" })).not.toBeInTheDocument();
  });

  it("shows an error and loads again on retry", async () => {
    mockUpcoming.mockRejectedValueOnce(new Error("offline"));
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: /try again/i }));
    expect(await screen.findByText("No drives scheduled yet")).toBeInTheDocument();
    expect(mockUpcoming).toHaveBeenCalledTimes(2);
  });
});
