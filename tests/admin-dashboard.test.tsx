import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StaffSession } from "~/features/admin/access-gate";
import { deleteDrive, listAllDrives, listRegistrations, saveDrive } from "~/features/admin/api";
import { Dashboard } from "~/features/admin/dashboard";
import { spotsTaken } from "~/features/drives/api";
import type { StaffRole } from "~/lib/supabase/database.types";
import { makeDrive, makeRegistration } from "./support/admin-fixtures";

vi.mock("~/features/drives/api", () => ({ spotsTaken: vi.fn() }));
vi.mock("~/features/admin/api", () => ({
  listAllDrives: vi.fn(),
  saveDrive: vi.fn(),
  deleteDrive: vi.fn(),
  listRegistrations: vi.fn(),
  setAttended: vi.fn(),
}));

const upcoming = makeDrive({ id: "up", title: "Tree plantation", capacity: 50 });
const draft = makeDrive({
  id: "dr",
  title: "Lake clean-up",
  activity: "cleanup",
  status: "draft",
  capacity: null,
  starts_at: "2026-12-20T01:30:00Z",
  ends_at: "2026-12-20T03:30:00Z",
});
const past = makeDrive({
  id: "pa",
  title: "Health camp",
  activity: "health_camp",
  status: "completed",
  starts_at: "2026-11-29T03:30:00Z",
  ends_at: "2026-11-29T07:30:00Z",
});

function renderDashboard(role: StaffRole = "admin") {
  const session: StaffSession = { role, email: "asha@example.org", signOut: vi.fn(async () => {}) };
  render(<Dashboard session={session} />);
  return { session, user: userEvent.setup() };
}

/** The list item for a drive, found by its title. */
const row = (title: string) =>
  screen.getByRole("heading", { name: title }).closest("li") as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T06:00:00Z"));
  vi.clearAllMocks();
  vi.mocked(listAllDrives).mockResolvedValue([upcoming, draft, past]);
  vi.mocked(spotsTaken).mockResolvedValue({ up: 12 });
  vi.mocked(listRegistrations).mockResolvedValue([]);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Dashboard: drive list", () => {
  it("shows who is signed in and lets them sign out", async () => {
    const { session, user } = renderDashboard("coordinator");
    expect(screen.getByText("asha@example.org")).toBeInTheDocument();
    expect(screen.getByText(/Coordinator/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(session.signOut).toHaveBeenCalledOnce();
  });

  it("lists upcoming drives with when, where, status and people registered", async () => {
    renderDashboard();
    const item = within(await screen.findByRole("list")).getByRole("listitem");
    expect(item).toHaveTextContent("Tree plantation");
    expect(item).toHaveTextContent("Open");
    expect(item).toHaveTextContent("Mon, 14 Dec · 7:00 am – 9:00 am · Sector 10 park");
    expect(item).toHaveTextContent("12 people registered of 50");
    expect(spotsTaken).toHaveBeenCalledWith(["up", "dr", "pa"]);
  });

  it("still lists the drives when the registration counts fail to load", async () => {
    vi.mocked(spotsTaken).mockRejectedValue(new Error("offline"));
    renderDashboard();
    expect(await screen.findByRole("heading", { name: "Tree plantation" })).toBeInTheDocument();
    expect(row("Tree plantation")).toHaveTextContent("0 people registered of 50");
  });

  it("reminds staff to complete a past drive that is still Open", async () => {
    const stillOpen = makeDrive({
      id: "old",
      title: "Old plantation",
      status: "published",
      starts_at: "2026-12-01T01:30:00Z",
      ends_at: "2026-12-01T03:30:00Z",
    });
    vi.mocked(listAllDrives).mockResolvedValue([stillOpen, past]);
    const { user } = renderDashboard();
    await user.click(await screen.findByRole("tab", { name: "Past (2)" }));
    const hint = "Add results and mark Completed to show it on the website.";
    expect(row("Old plantation")).toHaveTextContent(hint);
    expect(row("Health camp")).not.toHaveTextContent(hint);
  });

  it("shows tab counts and switches between Upcoming, Drafts and Past", async () => {
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });

    await user.click(screen.getByRole("tab", { name: "Drafts (1)" }));
    expect(screen.getByRole("heading", { name: "Lake clean-up" })).toBeInTheDocument();
    expect(row("Lake clean-up")).toHaveTextContent("0 people registered");
    expect(screen.queryByRole("heading", { name: "Tree plantation" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Past (1)" }));
    expect(screen.getByRole("heading", { name: "Health camp" })).toBeInTheDocument();
  });

  it("shows a load error with a retry button", async () => {
    vi.mocked(listAllDrives).mockRejectedValueOnce(new Error("Could not load drives: offline"));
    const { user } = renderDashboard();
    expect(await screen.findByText("Could not load drives: offline")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Tree plantation" })).toBeInTheDocument();
  });
});

describe("Dashboard: creating and editing", () => {
  it("creates a new drive, then shows it in the right tab and announces the save", async () => {
    const saved = makeDrive({ id: "new", title: "Road safety talk", status: "draft" });
    vi.mocked(saveDrive).mockResolvedValue(saved);
    const { user } = renderDashboard();
    await user.click(await screen.findByRole("button", { name: "New drive" }));

    expect(screen.getByRole("heading", { name: "New drive" })).toHaveFocus();
    // A new drive has no results yet, so those fields are hidden.
    expect(screen.queryByLabelText(/^People who came/)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Title/), "Road safety talk");
    await user.type(screen.getByLabelText(/^Date/), "2026-12-21");
    await user.type(screen.getByLabelText(/^Place/), "Govt school");
    await user.click(screen.getByRole("button", { name: "Save drive" }));

    expect(saveDrive).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Road safety talk",
        place: "Govt school",
        status: "draft",
        starts_at: "2026-12-21T01:30:00.000Z",
        ends_at: "2026-12-21T03:30:00.000Z",
      }),
      undefined,
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved as draft — not on the website yet.",
    );
    expect(screen.getByRole("tab", { name: "Drafts (2)" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("heading", { name: "Road safety talk" })).toBeInTheDocument();
  });

  it("edits a drive in place", async () => {
    vi.mocked(saveDrive).mockImplementation(async (values, id) => ({
      ...upcoming,
      ...values,
      id: id ?? "",
    }));
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Edit/ }));

    const title = screen.getByLabelText(/^Title/);
    expect(title).toHaveValue("Tree plantation");
    expect(screen.getByLabelText(/^People who came/)).toHaveValue(null);
    await user.clear(title);
    await user.type(title, "Neem plantation");
    await user.click(screen.getByRole("button", { name: "Save drive" }));

    expect(saveDrive).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Neem plantation" }),
      "up",
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Saved “Neem plantation”.");
    expect(screen.getByRole("heading", { name: "Neem plantation" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tree plantation" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Upcoming (1)" })).toBeInTheDocument();
  });

  it("duplicates a drive as a new draft one week later", async () => {
    vi.mocked(saveDrive).mockResolvedValue(makeDrive({ id: "copy", status: "draft" }));
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Duplicate/ }));

    expect(screen.getByRole("heading", { name: "New drive (copy)" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Title/)).toHaveValue("Tree plantation");
    expect(screen.getByLabelText(/^Date/)).toHaveValue("2026-12-21");
    expect(screen.getByLabelText(/^Status/)).toHaveValue("draft");
    expect(screen.queryByLabelText(/^People who came/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save drive" }));
    expect(saveDrive).toHaveBeenCalledWith(
      expect.objectContaining({ status: "draft", starts_at: "2026-12-21T01:30:00.000Z" }),
      undefined, // a new drive, not an update
    );
  });

  it("Cancel goes back to the list without saving", async () => {
    const { user } = renderDashboard();
    await user.click(await screen.findByRole("button", { name: "New drive" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Drives" })).toHaveFocus();
    expect(saveDrive).not.toHaveBeenCalled();
  });
});

describe("Dashboard: deleting", () => {
  it("only admins see Delete", async () => {
    renderDashboard("coordinator");
    await screen.findByRole("heading", { name: "Tree plantation" });
    expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Edit/ })).toBeInTheDocument();
  });

  it("asks for confirmation, then deletes and removes the drive", async () => {
    vi.mocked(deleteDrive).mockResolvedValue();
    const { user } = renderDashboard("admin");
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Delete/ }));

    const dialog = screen.getByRole("dialog", { name: "Delete this drive?" });
    expect(dialog).toHaveTextContent("“Tree plantation” and all its registrations will be deleted");
    expect(deleteDrive).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "Delete drive" }));
    expect(deleteDrive).toHaveBeenCalledWith("up");
    expect(await screen.findByText("Deleted “Tree plantation”.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Tree plantation" })).not.toBeInTheDocument();
  });

  it("Keep it closes the dialog without deleting", async () => {
    const { user } = renderDashboard("admin");
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Delete/ }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteDrive).not.toHaveBeenCalled();
  });

  it("shows the error in the dialog when deleting fails", async () => {
    vi.mocked(deleteDrive).mockRejectedValue(new Error("Could not delete the drive. Try again."));
    const { user } = renderDashboard("admin");
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Delete/ }));
    await user.click(screen.getByRole("button", { name: "Delete drive" }));
    // Focus moves to the error so screen-reader users hear it straight away.
    expect(await screen.findByText("Could not delete the drive. Try again.")).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // The page behind the open dialog is hidden from screen readers, hence `hidden: true`.
    expect(
      screen.getByRole("heading", { name: "Tree plantation", hidden: true }),
    ).toBeInTheDocument();
  });
});

describe("Dashboard: registrations", () => {
  it("opens a drive's registrations and comes back", async () => {
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Registrations/ }));

    expect(screen.getByRole("heading", { name: "Registrations: Tree plantation" })).toHaveFocus();
    expect(listRegistrations).toHaveBeenCalledWith("up");

    await user.click(screen.getByRole("button", { name: "All drives" }));
    expect(screen.getByRole("heading", { name: "Tree plantation" })).toBeInTheDocument();
  });

  it("prefills “People who came” on Edit from the attendance ticked there", async () => {
    vi.mocked(listRegistrations).mockResolvedValue([
      makeRegistration({ id: "r1", party_size: 2, attended: true }),
      makeRegistration({ id: "r2", party_size: 3, attended: true }),
      makeRegistration({ id: "r3", party_size: 4, attended: false }),
    ]);
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Registrations/ }));
    await screen.findAllByText("Asha Verma", { selector: "p" });
    await user.click(screen.getByRole("button", { name: "All drives" }));

    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Edit/ }));
    expect(screen.getByLabelText(/^People who came/)).toHaveValue(5);
  });

  it("doesn't overwrite a saved attended count", async () => {
    vi.mocked(listAllDrives).mockResolvedValue([{ ...upcoming, attended_count: 40 }]);
    vi.mocked(listRegistrations).mockResolvedValue([makeRegistration({ attended: true })]);
    const { user } = renderDashboard();
    await screen.findByRole("heading", { name: "Tree plantation" });
    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Registrations/ }));
    await screen.findByText("Asha Verma", { selector: "p" });
    await user.click(screen.getByRole("button", { name: "All drives" }));

    await user.click(within(row("Tree plantation")).getByRole("button", { name: /Edit/ }));
    expect(screen.getByLabelText(/^People who came/)).toHaveValue(40);
  });
});
