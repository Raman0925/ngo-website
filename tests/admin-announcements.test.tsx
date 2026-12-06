import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnnouncementsAdmin } from "~/features/admin/announcements/announcements-admin";
import {
  deleteAnnouncement,
  listAnnouncements,
  saveAnnouncement,
} from "~/features/admin/announcements/api";
import type { Announcement } from "~/lib/supabase/database.types";

vi.mock("~/features/admin/announcements/api", () => ({
  listAnnouncements: vi.fn(),
  saveAnnouncement: vi.fn(),
  deleteAnnouncement: vi.fn(),
}));

const makeAnnouncement = (overrides: Partial<Announcement> = {}): Announcement => ({
  id: "a1",
  title: "Plantation drive this Sunday",
  message: "Join us at Tilyar Lake at 7 am.",
  link_url: "/events",
  link_label: "Register now",
  published: true,
  ends_at: null,
  created_by: null,
  created_at: "2026-12-05T10:00:00Z",
  updated_at: "2026-12-05T10:00:00Z",
  ...overrides,
});

const live = makeAnnouncement({ ends_at: "2026-12-31T18:29:59.999Z" });
const draft = makeAnnouncement({
  id: "a2",
  title: "Health camp next month",
  message: "Details soon.",
  link_url: null,
  link_label: null,
  published: false,
  created_at: "2026-12-04T10:00:00Z",
});
const ended = makeAnnouncement({
  id: "a3",
  title: "Diwali clean-up",
  message: "Thanks to everyone who came.",
  link_url: "https://example.org/photos",
  link_label: "See photos",
  ends_at: "2026-11-15T18:29:59.999Z",
  created_at: "2026-11-01T10:00:00Z",
});

function renderAdmin() {
  // The tabs pass the session, but this tab doesn't need it.
  render(<AnnouncementsAdmin />);
  return userEvent.setup();
}

/** The list item for an announcement, found by its title. */
const row = (title: string) =>
  screen.getByRole("heading", { name: title }).closest("li") as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T06:00:00Z"));
  vi.clearAllMocks();
  vi.mocked(listAnnouncements).mockResolvedValue([live, draft, ended]);
  vi.mocked(deleteAnnouncement).mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("AnnouncementsAdmin: list", () => {
  it("shows a loading message, then every announcement in order", async () => {
    renderAdmin();
    expect(screen.getByText("Loading announcements…")).toBeInTheDocument();
    await screen.findByRole("heading", { name: "Announcements" });
    const titles = within(screen.getByRole("list"))
      .getAllByRole("heading")
      .map((h) => h.textContent);
    expect(titles).toEqual([live.title, draft.title, ended.title]);
  });

  it("shows each one's status, end date, message and button", async () => {
    renderAdmin();
    await screen.findByRole("heading", { name: live.title });
    expect(row(live.title)).toHaveTextContent("Live");
    expect(row(live.title)).toHaveTextContent("Shows until 31 Dec 2026");
    expect(row(live.title)).toHaveTextContent("Join us at Tilyar Lake at 7 am.");
    expect(row(live.title)).toHaveTextContent("Register now → /events");

    expect(row(draft.title)).toHaveTextContent("Draft");
    expect(row(draft.title)).not.toHaveTextContent("Shows until");
    expect(row(draft.title)).not.toHaveTextContent("→");

    expect(row(ended.title)).toHaveTextContent("Ended");
    expect(row(ended.title)).toHaveTextContent("Ended on 15 Nov 2026");
  });

  it("says so when there are none", async () => {
    vi.mocked(listAnnouncements).mockResolvedValue([]);
    renderAdmin();
    expect(await screen.findByText("No announcements yet.")).toBeInTheDocument();
  });

  it("shows a load error with a retry button", async () => {
    vi.mocked(listAnnouncements).mockRejectedValueOnce(
      new Error("Could not load announcements. Please try again."),
    );
    const user = renderAdmin();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load announcements. Please try again.",
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: live.title })).toBeInTheDocument();
  });
});

describe("AnnouncementsAdmin: creating", () => {
  it("creates a draft by default and announces it", async () => {
    const saved = makeAnnouncement({
      id: "new",
      title: "Volunteers needed",
      message: "We need help on Saturday.",
      link_url: null,
      link_label: null,
      published: false,
      created_at: "2026-12-10T06:00:00Z",
    });
    vi.mocked(saveAnnouncement).mockResolvedValue(saved);
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: "New announcement" }));

    expect(screen.getByRole("heading", { name: "New announcement" })).toHaveFocus();
    expect(screen.getByLabelText("Show on the website")).not.toBeChecked();
    await user.type(screen.getByLabelText(/^Title/), "Volunteers needed");
    await user.type(screen.getByLabelText(/^Message/), "We need help on Saturday.");
    await user.click(screen.getByRole("button", { name: "Save announcement" }));

    expect(saveAnnouncement).toHaveBeenCalledWith(
      {
        title: "Volunteers needed",
        message: "We need help on Saturday.",
        link_url: null,
        link_label: null,
        ends_at: null,
        published: false,
      },
      undefined,
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved “Volunteers needed” as a draft — not on the website yet.",
    );
    expect(screen.getByRole("heading", { name: "Announcements" })).toHaveFocus();
    // Newest first: the new one is at the top.
    expect(within(screen.getByRole("list")).getAllByRole("heading")[0]).toHaveTextContent(
      "Volunteers needed",
    );
    expect(row("Volunteers needed")).toHaveTextContent("Draft");
  });

  it("publishes with a button and an end date", async () => {
    const saved = makeAnnouncement({ id: "new", title: "Blood donation camp" });
    vi.mocked(saveAnnouncement).mockResolvedValue(saved);
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: "New announcement" }));

    await user.type(screen.getByLabelText(/^Title/), "Blood donation camp");
    await user.type(screen.getByLabelText(/^Message/), "Sunday at the civil hospital.");
    await user.type(screen.getByLabelText(/^Button link/), "https://forms.example.org/blood");
    await user.type(screen.getByLabelText(/^Button text/), "Sign up");
    await user.type(screen.getByLabelText(/^Show until/), "2026-12-20");
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Save announcement" }));

    expect(saveAnnouncement).toHaveBeenCalledWith(
      {
        title: "Blood donation camp",
        message: "Sunday at the civil hospital.",
        link_url: "https://forms.example.org/blood",
        link_label: "Sign up",
        ends_at: "2026-12-20T18:29:59.999Z",
        published: true,
      },
      undefined,
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved “Blood donation camp”. It's on the home page now.",
    );
  });

  it("shows field errors and doesn't save", async () => {
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: "New announcement" }));
    await user.type(screen.getByLabelText(/^Button link/), "www.example.org");
    await user.click(screen.getByRole("button", { name: "Save announcement" }));

    expect(await screen.findAllByText("At least 3 characters")).toHaveLength(2);
    expect(screen.getByLabelText(/^Button link/)).toHaveAccessibleDescription(
      expect.stringContaining("Use a page on this site like /events"),
    );
    expect(screen.getByText("Add the text for the button")).toBeInTheDocument();
    expect(saveAnnouncement).not.toHaveBeenCalled();
  });

  it("keeps the form open and shows the error when saving fails", async () => {
    vi.mocked(saveAnnouncement).mockRejectedValue(
      new Error("Could not save the announcement. Your account isn't allowed to do this."),
    );
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: "New announcement" }));
    await user.type(screen.getByLabelText(/^Title/), "Volunteers needed");
    await user.type(screen.getByLabelText(/^Message/), "We need help.");
    await user.click(screen.getByRole("button", { name: "Save announcement" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Your account isn't allowed to do this.");
    expect(alert).toHaveFocus();
    expect(screen.getByLabelText(/^Title/)).toHaveValue("Volunteers needed");
  });

  it("goes back to the list without saving on Cancel", async () => {
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: "New announcement" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Announcements" })).toHaveFocus();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(saveAnnouncement).not.toHaveBeenCalled();
  });
});

describe("AnnouncementsAdmin: editing", () => {
  it("fills the form with the announcement and saves changes by id", async () => {
    vi.mocked(saveAnnouncement).mockImplementation(async (values, id) => ({
      ...live,
      ...values,
      id: id!,
    }));
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: `Edit ${live.title}` }));

    expect(screen.getByRole("heading", { name: "Edit announcement" })).toHaveFocus();
    expect(screen.getByLabelText(/^Title/)).toHaveValue(live.title);
    expect(screen.getByLabelText(/^Message/)).toHaveValue(live.message);
    expect(screen.getByLabelText(/^Button link/)).toHaveValue("/events");
    expect(screen.getByLabelText(/^Button text/)).toHaveValue("Register now");
    expect(screen.getByLabelText(/^Show until/)).toHaveValue("2026-12-31");
    expect(screen.getByLabelText("Show on the website")).toBeChecked();

    await user.clear(screen.getByLabelText(/^Title/));
    await user.type(screen.getByLabelText(/^Title/), "Plantation moved to Saturday");
    await user.click(screen.getByRole("button", { name: "Save announcement" }));

    expect(saveAnnouncement).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Plantation moved to Saturday",
        ends_at: "2026-12-31T18:29:59.999Z",
      }),
      "a1",
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved “Plantation moved to Saturday”. It's on the home page now.",
    );
    expect(screen.queryByRole("heading", { name: live.title })).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("asks for a new end date before saving an ended announcement", async () => {
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: `Edit ${ended.title}` }));
    await user.click(screen.getByRole("button", { name: "Save announcement" }));
    expect(
      await screen.findByText("Pick today or a later date, or leave it empty"),
    ).toBeInTheDocument();
    expect(saveAnnouncement).not.toHaveBeenCalled();
  });
});

describe("AnnouncementsAdmin: deleting", () => {
  it("asks first, then deletes and announces it", async () => {
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: `Delete ${draft.title}` }));
    const dialog = screen.getByRole("dialog", { name: "Delete this announcement?" });
    expect(dialog).toHaveTextContent(`${draft.title} will be removed from the website`);

    await user.click(within(dialog).getByRole("button", { name: "Delete announcement" }));
    expect(deleteAnnouncement).toHaveBeenCalledWith("a2");
    expect(await screen.findByRole("status")).toHaveTextContent(`Deleted “${draft.title}”.`);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: draft.title })).not.toBeInTheDocument();
  });

  it("keeps it when you change your mind", async () => {
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: `Delete ${draft.title}` }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(deleteAnnouncement).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: draft.title })).toBeInTheDocument();
  });

  it("shows the error in the dialog when deleting fails", async () => {
    vi.mocked(deleteAnnouncement).mockRejectedValueOnce(
      new Error("Could not delete the announcement. Please try again."),
    );
    const user = renderAdmin();
    await user.click(await screen.findByRole("button", { name: `Delete ${draft.title}` }));
    await user.click(screen.getByRole("button", { name: "Delete announcement" }));
    const dialog = screen.getByRole("dialog");
    expect(
      await within(dialog).findByText("Could not delete the announcement. Please try again."),
    ).toBeInTheDocument();
    // Still listed (behind the open dialog, so hidden from the accessibility tree for now).
    expect(screen.getByRole("heading", { name: draft.title, hidden: true })).toBeInTheDocument();
  });
});
