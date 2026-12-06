import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteJob, listAllJobs, saveJob } from "~/features/admin/jobs/api";
import { JobsAdmin } from "~/features/admin/jobs/jobs-admin";
import type { JobRow } from "~/lib/supabase/database.types";

vi.mock("~/features/admin/jobs/api", () => ({
  listAllJobs: vi.fn(),
  saveJob: vi.fn(),
  deleteJob: vi.fn(),
}));

function makeJob(overrides: Partial<JobRow> = {}): JobRow {
  return {
    id: "j1",
    title: "Program Coordinator",
    location: "Rohtak",
    type: "Full-time",
    summary: "Lead our learning centres in Rohtak.",
    responsibilities: ["Plan classes", "Train facilitators"],
    requirements: ["Graduate"],
    apply_url: null,
    published: true,
    created_by: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

const published = makeJob();
const draft = makeJob({
  id: "j2",
  title: "Weekend Volunteer",
  location: "Remote",
  type: "Volunteer",
  published: false,
});

function renderJobs() {
  render(<JobsAdmin />);
  return userEvent.setup();
}

/** The list item for a job, found by its title. */
const row = (title: string) =>
  screen.getByRole("heading", { name: title }).closest("li") as HTMLElement;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listAllJobs).mockResolvedValue([published, draft]);
});

describe("JobsAdmin: list", () => {
  it("shows a loading message first", () => {
    vi.mocked(listAllJobs).mockReturnValue(new Promise(() => {}));
    renderJobs();
    expect(screen.getByText("Loading jobs…")).toBeInTheDocument();
  });

  it("lists every job with its type, location and status", async () => {
    renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    expect(row("Program Coordinator")).toHaveTextContent("Published");
    expect(row("Program Coordinator")).toHaveTextContent("Full-time");
    expect(row("Program Coordinator")).toHaveTextContent("Rohtak");
    expect(row("Weekend Volunteer")).toHaveTextContent("Draft");
    expect(row("Weekend Volunteer")).toHaveTextContent("Volunteer");
    expect(row("Weekend Volunteer")).toHaveTextContent("Remote");
  });

  it("names each button after its job", async () => {
    renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    expect(screen.getByRole("button", { name: "Edit Program Coordinator" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete Weekend Volunteer" })).toBeInTheDocument();
  });

  it("says so when there are no jobs yet", async () => {
    vi.mocked(listAllJobs).mockResolvedValue([]);
    renderJobs();
    expect(await screen.findByText(/No jobs yet/)).toBeInTheDocument();
  });

  it("shows a load error with a retry button", async () => {
    vi.mocked(listAllJobs).mockRejectedValueOnce(
      new Error("Could not load jobs. Please try again."),
    );
    const user = renderJobs();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load jobs.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Program Coordinator" })).toBeInTheDocument();
  });
});

describe("JobsAdmin: creating and editing", () => {
  it("creates a job, turning each line into a list item", async () => {
    const saved = makeJob({ id: "new", title: "Field Officer", published: false });
    vi.mocked(saveJob).mockResolvedValue(saved);
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "New job" }));

    expect(screen.getByRole("heading", { name: "New job" })).toHaveFocus();
    expect(screen.getByLabelText("Show on the website")).not.toBeChecked();
    await user.type(screen.getByLabelText(/^Job title/), "Field Officer");
    await user.type(screen.getByLabelText(/^Location/), "Jind");
    await user.selectOptions(screen.getByLabelText(/^Type/), "Internship");
    await user.type(screen.getByLabelText(/^Summary/), "Support our health camps in Jind.");
    await user.type(
      screen.getByLabelText(/^Responsibilities/),
      "Plan camps{enter}{enter}  Keep records  ",
    );
    await user.type(screen.getByLabelText(/^Apply link/), "mailto:jobs@example.org");
    await user.click(screen.getByRole("button", { name: "Save job" }));

    expect(saveJob).toHaveBeenCalledWith(
      {
        title: "Field Officer",
        location: "Jind",
        type: "Internship",
        summary: "Support our health camps in Jind.",
        responsibilities: ["Plan camps", "Keep records"],
        requirements: [],
        apply_url: "mailto:jobs@example.org",
        published: false,
      },
      undefined,
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved as draft — not on the website yet.",
    );
    expect(screen.getByRole("heading", { name: "Jobs" })).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Field Officer" })).toBeInTheDocument();
  });

  it("shows plain-words errors and doesn't save an invalid job", async () => {
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "New job" }));
    await user.type(screen.getByLabelText(/^Job title/), "ab");
    await user.type(screen.getByLabelText(/^Apply link/), "http://example.org");
    await user.click(screen.getByRole("button", { name: "Save job" }));

    expect(await screen.findByText("At least 3 characters")).toBeInTheDocument();
    expect(screen.getByText(/Where is the job/)).toBeInTheDocument();
    expect(screen.getByText(/at least 10 characters/)).toBeInTheDocument();
    expect(screen.getByText(/Paste a link that starts with https:\/\//)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Job title/)).toHaveAttribute("aria-invalid", "true");
    expect(saveJob).not.toHaveBeenCalled();
  });

  it("explains which line is too long", async () => {
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "New job" }));
    const requirements = screen.getByLabelText(/^Requirements/);
    await user.click(requirements);
    await user.paste(`Hindi\n${"x".repeat(201)}`);
    await user.click(screen.getByRole("button", { name: "Save job" }));
    expect(await screen.findByText(/Line 2 is too long/)).toBeInTheDocument();
  });

  it("edits a job with its current details filled in", async () => {
    vi.mocked(saveJob).mockImplementation(async (values, id) => ({
      ...published,
      ...values,
      id: id ?? "",
    }));
    const user = renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    await user.click(screen.getByRole("button", { name: "Edit Program Coordinator" }));

    expect(screen.getByRole("heading", { name: "Edit job" })).toHaveFocus();
    const title = screen.getByLabelText(/^Job title/);
    expect(title).toHaveValue("Program Coordinator");
    expect(screen.getByLabelText(/^Responsibilities/)).toHaveValue(
      "Plan classes\nTrain facilitators",
    );
    expect(screen.getByLabelText("Show on the website")).toBeChecked();
    await user.clear(title);
    await user.type(title, "Senior Coordinator");
    await user.click(screen.getByRole("button", { name: "Save job" }));

    expect(saveJob).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Senior Coordinator",
        responsibilities: ["Plan classes", "Train facilitators"],
        published: true,
      }),
      "j1",
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Saved “Senior Coordinator”.");
    expect(screen.queryByRole("heading", { name: "Program Coordinator" })).not.toBeInTheDocument();
  });

  it("keeps an edited job in its place in the list", async () => {
    vi.mocked(saveJob).mockImplementation(async (values, id) => ({ ...draft, ...values, id: id! }));
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "Edit Weekend Volunteer" }));
    const title = screen.getByLabelText(/^Job title/);
    await user.clear(title);
    await user.type(title, "Weekend Helper");
    await user.click(screen.getByRole("button", { name: "Save job" }));

    await screen.findByRole("heading", { name: "Weekend Helper" });
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(["Program Coordinator", "Weekend Helper"]);
  });

  it("puts a new job at the top of the list", async () => {
    vi.mocked(saveJob).mockImplementation(async (values) => ({
      ...published,
      ...values,
      id: "j3",
    }));
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "New job" }));
    await user.type(screen.getByLabelText(/^Job title/), "Accountant");
    await user.type(screen.getByLabelText(/^Location/), "Rohtak");
    await user.type(screen.getByLabelText(/^Summary/), "Keep our books in order every month.");
    await user.click(screen.getByRole("button", { name: "Save job" }));

    await screen.findByRole("heading", { name: "Accountant" });
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(["Accountant", "Program Coordinator", "Weekend Volunteer"]);
  });

  it("keeps the form open and shows the error when saving fails", async () => {
    vi.mocked(saveJob).mockRejectedValue(
      new Error("Could not save the job. Your account isn't allowed to do this."),
    );
    const user = renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    await user.click(screen.getByRole("button", { name: "Edit Program Coordinator" }));
    await user.click(screen.getByRole("button", { name: "Save job" }));

    const error = await screen.findByText(/Your account isn't allowed/);
    expect(error).toHaveAttribute("role", "alert");
    expect(error).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Edit job" })).toBeInTheDocument();
  });

  it("Cancel goes back to the list without saving", async () => {
    const user = renderJobs();
    await user.click(await screen.findByRole("button", { name: "New job" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Jobs" })).toHaveFocus();
    expect(saveJob).not.toHaveBeenCalled();
  });
});

describe("JobsAdmin: deleting", () => {
  it("asks first, then deletes and removes the job", async () => {
    vi.mocked(deleteJob).mockResolvedValue();
    const user = renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    await user.click(screen.getByRole("button", { name: "Delete Program Coordinator" }));

    const dialog = screen.getByRole("dialog", { name: "Delete this job?" });
    expect(dialog).toHaveTextContent("“Program Coordinator” will be removed from the website");
    expect(deleteJob).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "Delete job" }));
    expect(deleteJob).toHaveBeenCalledWith("j1");
    expect(await screen.findByRole("status")).toHaveTextContent("Deleted “Program Coordinator”.");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Program Coordinator" })).not.toBeInTheDocument();
  });

  it("Keep it closes the dialog without deleting", async () => {
    const user = renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    await user.click(screen.getByRole("button", { name: "Delete Program Coordinator" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteJob).not.toHaveBeenCalled();
  });

  it("shows the error in the dialog when deleting fails", async () => {
    vi.mocked(deleteJob).mockRejectedValue(
      new Error("Could not delete the job. Please try again."),
    );
    const user = renderJobs();
    await screen.findByRole("heading", { name: "Program Coordinator" });
    await user.click(screen.getByRole("button", { name: "Delete Program Coordinator" }));
    await user.click(screen.getByRole("button", { name: "Delete job" }));
    expect(await screen.findByText("Could not delete the job. Please try again.")).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
