import type { User } from "@supabase/supabase-js";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { site } from "~/content/site";
import { registerForDrive } from "~/features/drives/api";
import { PastDrives, UpcomingDrives } from "~/features/drives/drive-lists";
import type { DrivesState } from "~/features/drives/use-drives";
import { makeDrive } from "./support/fake-supabase";

vi.mock("~/features/drives/api", () => ({
  registerForDrive: vi.fn(),
  myLatestRegistration: vi.fn().mockResolvedValue(null),
}));
const mockRegister = vi.mocked(registerForDrive);

function renderUpcoming(state: DrivesState, user: User | null = null) {
  const onRegistered = vi.fn();
  const onRetry = vi.fn();
  render(
    <MemoryRouter>
      <UpcomingDrives state={state} user={user} onRegistered={onRegistered} onRetry={onRetry} />
    </MemoryRouter>,
  );
  return { onRegistered, onRetry };
}

const ready = (upcoming = [makeDrive()], taken: Record<string, number> = {}): DrivesState => ({
  status: "ready",
  upcoming,
  past: [],
  taken,
});

beforeEach(() => mockRegister.mockReset());

describe("UpcomingDrives states", () => {
  it("announces that drives are loading", () => {
    renderUpcoming({ status: "loading" });
    expect(screen.getByRole("status")).toHaveTextContent("Loading drives…");
  });

  it("shows a friendly fallback with the WhatsApp link when there is no backend", () => {
    renderUpcoming({ status: "unavailable" });
    expect(screen.getByText("Drive schedule coming soon")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toHaveAttribute("href", site.contact.whatsappCommunityUrl);
  });

  it("offers to try again after an error", async () => {
    const { onRetry } = renderUpcoming({ status: "error" });
    expect(screen.getByText("We couldn't load the drives")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("points to the WhatsApp Community when nothing is scheduled", () => {
    renderUpcoming(ready([]));
    expect(screen.getByText("No drives scheduled yet")).toBeInTheDocument();
    expect(screen.getByText(/join the whatsapp community to hear first/i)).toBeInTheDocument();
  });
});

describe("drive cards", () => {
  it("shows the drive's details", () => {
    renderUpcoming(ready([makeDrive({ maps_url: "https://maps.app.goo.gl/x" })]));
    const card = screen.getByRole("article", { name: "Sunday plantation at Tilyar Lake" });
    expect(within(card).getByText("Sapling plantation")).toBeInTheDocument();
    expect(within(card).getByText("Main gate")).toBeInTheDocument();
    expect(within(card).getByText("Water bottle and a cap")).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: /open in google maps/i })).toHaveAttribute(
      "href",
      "https://maps.app.goo.gl/x",
    );
    expect(within(card).getByRole("button", { name: "Register" })).toBeInTheDocument();
  });

  it("shows how many spots are left when the drive has a limit", () => {
    renderUpcoming(ready([makeDrive({ capacity: 20 })], { d1: 17 }));
    expect(screen.getByText("3 spots left")).toBeInTheDocument();
  });

  it("doesn't mention spots for drives without a limit", () => {
    renderUpcoming(ready([makeDrive({ capacity: null })], { d1: 17 }));
    expect(screen.queryByText(/spots? left/)).not.toBeInTheDocument();
  });

  it("closes registration when the drive is full", () => {
    renderUpcoming(ready([makeDrive({ capacity: 20 })], { d1: 20 }));
    expect(screen.getByText("Full")).toBeInTheDocument();
    expect(screen.getByText(/this drive is full/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
  });

  it("marks cancelled drives and hides the Register button", () => {
    renderUpcoming(ready([makeDrive({ status: "cancelled" })]));
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.getByText(/this drive has been cancelled/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
  });

  it("closes registration once the drive has started", () => {
    const started = makeDrive({
      starts_at: new Date(Date.now() - 3600_000).toISOString(),
      ends_at: new Date(Date.now() + 3600_000).toISOString(),
    });
    renderUpcoming(ready([started]));
    expect(screen.getByText(/happening now/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
  });
});

describe("registering from a card", () => {
  async function registerThroughDialog(user: User | null = null) {
    mockRegister.mockResolvedValue("reg-1");
    const handlers = renderUpcoming(ready([makeDrive({ capacity: 10 })], { d1: 8 }), user);
    const u = userEvent.setup();
    await u.click(screen.getByRole("button", { name: "Register" }));
    const dialog = screen.getByRole("dialog", { name: "Sunday plantation at Tilyar Lake" });
    await u.type(within(dialog).getByLabelText(/your name/i), "Asha");
    await u.type(within(dialog).getByLabelText(/mobile number/i), "9876543210");
    await u.selectOptions(within(dialog).getByLabelText(/how many people/i), "2");
    await u.click(within(dialog).getByRole("button", { name: "Register" }));
    return { ...handlers, dialog };
  }

  it("opens the form in a dialog and shows the success view", async () => {
    const { dialog, onRegistered } = await registerThroughDialog();

    const heading = await within(dialog).findByRole("heading", { name: "You're registered!" });
    expect(heading).toHaveFocus();
    expect(within(dialog).getByText(/we've saved 2 spots/i)).toBeInTheDocument();
    expect(onRegistered).toHaveBeenCalledWith("d1", 2);
  });

  it("offers the WhatsApp Community, calendar links and sign-in", async () => {
    const { dialog } = await registerThroughDialog();
    await within(dialog).findByRole("heading", { name: "You're registered!" });

    expect(
      within(dialog).getByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /google calendar/i })).toHaveAttribute(
      "href",
      expect.stringContaining("https://calendar.google.com/calendar/render?"),
    );
    expect(
      within(dialog).getByRole("button", { name: /add to calendar \(\.ics\)/i }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /sign in next time to keep track of your drives/i }),
    ).toHaveAttribute("href", "/account");
  });

  it("doesn't ask signed-in volunteers to sign in", async () => {
    const signedIn = { id: "user-1", user_metadata: {} } as unknown as User;
    const { dialog } = await registerThroughDialog(signedIn);
    await within(dialog).findByRole("heading", { name: "You're registered!" });
    expect(within(dialog).queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
  });
});

describe("taking the last spot", () => {
  /** Like the events page: registering updates the spot count. */
  function PageWithOneSpotLeft() {
    const [taken, setTaken] = useState(9);
    return (
      <UpcomingDrives
        state={ready([makeDrive({ capacity: 10 })], { d1: taken })}
        user={null}
        onRegistered={(_, people) => setTaken((t) => t + people)}
        onRetry={() => {}}
      />
    );
  }

  it("keeps the success dialog open, then shows the drive as full", async () => {
    mockRegister.mockResolvedValue("reg-1");
    render(
      <MemoryRouter>
        <PageWithOneSpotLeft />
      </MemoryRouter>,
    );
    const u = userEvent.setup();
    await u.click(screen.getByRole("button", { name: "Register" }));
    const dialog = screen.getByRole("dialog");
    await u.type(within(dialog).getByLabelText(/your name/i), "Asha");
    await u.type(within(dialog).getByLabelText(/mobile number/i), "9876543210");
    await u.click(within(dialog).getByRole("button", { name: "Register" }));

    expect(
      await within(dialog).findByRole("heading", { name: "You're registered!" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBe(dialog);

    await u.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Full")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /you're registered/i })).toBeInTheDocument();
  });
});

describe("PastDrives", () => {
  it("shows each drive's results", () => {
    render(
      <PastDrives
        drives={[
          makeDrive({
            id: "p1",
            status: "completed",
            title: "Clean-up at Sector 4 park",
            attended_count: 42,
            saplings_planted: 1200,
            result_summary: "We cleared 30 bags of plastic.",
          }),
          makeDrive({
            id: "p2",
            status: "completed",
            title: "Health camp",
            activity: "health_camp",
          }),
        ]}
      />,
    );
    const first = screen.getAllByRole("article")[0]!;
    expect(within(first).getByRole("heading")).toHaveTextContent("Clean-up at Sector 4 park");
    expect(within(first).getByText("42")).toBeInTheDocument();
    expect(within(first).getByText("volunteers joined")).toBeInTheDocument();
    expect(within(first).getByText("1,200")).toBeInTheDocument();
    expect(within(first).getByText("saplings planted")).toBeInTheDocument();
    expect(within(first).getByText("We cleared 30 bags of plastic.")).toBeInTheDocument();

    const second = screen.getAllByRole("article")[1]!;
    expect(within(second).getByText("Health camp", { selector: "span" })).toBeInTheDocument();
    expect(within(second).queryByText("saplings planted")).not.toBeInTheDocument();
  });
});
