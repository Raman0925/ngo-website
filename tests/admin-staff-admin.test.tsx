import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StaffSession } from "~/features/admin/access-gate";
import type * as StaffApi from "~/features/admin/staff/api";
import { addStaff, listStaff, removeStaff } from "~/features/admin/staff/api";
import { StaffAdmin } from "~/features/admin/staff/staff-admin";
import type { StaffMember } from "~/lib/supabase/database.types";

vi.mock("~/features/admin/staff/api", async (importOriginal) => ({
  // Keep the real labels; only the database calls are fakes.
  ...(await importOriginal<typeof StaffApi>()),
  listStaff: vi.fn(),
  addStaff: vi.fn(),
  removeStaff: vi.fn(),
}));

const me: StaffMember = {
  user_id: "u-me",
  email: "asha@example.org",
  role: "admin",
  created_at: "2026-12-01T00:00:00Z",
};
const ravi: StaffMember = {
  user_id: "u-ravi",
  email: "ravi@example.org",
  role: "coordinator",
  created_at: "2026-12-02T00:00:00Z",
};
const nina: StaffMember = {
  user_id: "u-nina",
  email: "nina@example.com",
  role: "coordinator",
  created_at: "2026-12-06T00:00:00Z",
};

function renderStaff() {
  // Different letter case from the list on purpose: "you" must still match.
  const session: StaffSession = {
    role: "admin",
    email: "Asha@Example.org",
    signOut: vi.fn(async () => {}),
  };
  render(<StaffAdmin session={session} />);
  return userEvent.setup();
}

/** Emails also appear in hidden button text; this finds the one shown in the list. */
const IN_LIST = { selector: "li > div > p" };

/** The list item for a staff member, found by email. */
const row = (email: string) => screen.getByText(email, IN_LIST).closest("li") as HTMLElement;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listStaff).mockResolvedValue([me, ravi]);
  vi.mocked(addStaff).mockResolvedValue(undefined);
  vi.mocked(removeStaff).mockResolvedValue(undefined);
});

describe("StaffAdmin: list", () => {
  it("explains who can do what", async () => {
    renderStaff();
    expect(
      screen.getByText(
        "Admins and coordinators can manage drives, announcements, jobs, team and gallery. Only admins can add or remove staff.",
      ),
    ).toBeInTheDocument();
    await screen.findByText("ravi@example.org", IN_LIST);
  });

  it("shows a loading message, then each person with their role", async () => {
    renderStaff();
    expect(screen.getByText("Loading staff…")).toBeInTheDocument();
    const list = await screen.findByRole("list", { name: "Staff members" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(row("asha@example.org")).toHaveTextContent("Admin");
    expect(row("ravi@example.org")).toHaveTextContent("Coordinator");
  });

  it("marks your own row and shows no controls on it", async () => {
    renderStaff();
    await screen.findByText("asha@example.org", IN_LIST);
    const mine = row("asha@example.org");
    expect(mine).toHaveTextContent("(you)");
    expect(within(mine).queryByRole("button")).not.toBeInTheDocument();
    expect(row("ravi@example.org")).not.toHaveTextContent("(you)");
    expect(within(row("ravi@example.org")).getAllByRole("button")).toHaveLength(2);
  });

  it("says so when there is no staff", async () => {
    vi.mocked(listStaff).mockResolvedValue([]);
    renderStaff();
    expect(await screen.findByText("No staff yet.")).toBeInTheDocument();
  });

  it("shows a load error with a retry button", async () => {
    vi.mocked(listStaff).mockRejectedValueOnce(new Error("Only admins can manage staff."));
    const user = renderStaff();
    expect(await screen.findByRole("alert")).toHaveTextContent("Only admins can manage staff.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("ravi@example.org", IN_LIST)).toBeInTheDocument();
  });
});

describe("StaffAdmin: adding staff", () => {
  it("explains that the person must have signed in once", async () => {
    renderStaff();
    expect(screen.getByLabelText(/^Email/)).toHaveAccessibleDescription(
      "They must have signed in once on this site with Google (Sign in → Continue with Google).",
    );
    await screen.findByText("ravi@example.org", IN_LIST);
  });

  it("adds someone as Coordinator by default, then shows them in the list", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    expect(screen.getByLabelText(/^Role/)).toHaveValue("coordinator");

    vi.mocked(listStaff).mockResolvedValue([me, nina, ravi]);
    await user.type(screen.getByLabelText(/^Email/), " Nina@Example.com ");
    await user.click(screen.getByRole("button", { name: "Add staff" }));

    expect(addStaff).toHaveBeenCalledWith("nina@example.com", "coordinator");
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Added nina@example.com as Coordinator.",
    );
    expect(await screen.findByText("nina@example.com", IN_LIST)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toHaveValue("");
  });

  it("adds someone as Admin when picked", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.type(screen.getByLabelText(/^Email/), "nina@example.com");
    await user.selectOptions(screen.getByLabelText(/^Role/), "admin");
    await user.click(screen.getByRole("button", { name: "Add staff" }));
    expect(addStaff).toHaveBeenCalledWith("nina@example.com", "admin");
    expect(await screen.findByRole("status")).toHaveTextContent("Added nina@example.com as Admin.");
  });

  it("says Changed when the person is already staff", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.type(screen.getByLabelText(/^Email/), "ravi@example.org");
    await user.selectOptions(screen.getByLabelText(/^Role/), "admin");
    await user.click(screen.getByRole("button", { name: "Add staff" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Changed ravi@example.org to Admin.",
    );
  });

  it("checks the email before calling the database", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.click(screen.getByRole("button", { name: "Add staff" }));
    expect(await screen.findByText("Enter their email address")).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Email/), "nina");
    await user.click(screen.getByRole("button", { name: "Add staff" }));
    expect(
      await screen.findByText("Enter an email address like name@example.com"),
    ).toBeInTheDocument();
    expect(addStaff).not.toHaveBeenCalled();
  });

  it("shows the error and keeps the email when adding fails", async () => {
    const message =
      "No account with that email yet. Ask them to sign in once with Google on this site, then try again.";
    vi.mocked(addStaff).mockRejectedValueOnce(new Error(message));
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.type(screen.getByLabelText(/^Email/), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Add staff" }));

    const alert = await screen.findByText(message);
    expect(alert).toHaveAttribute("role", "alert");
    expect(alert).toHaveFocus();
    expect(screen.getByLabelText(/^Email/)).toHaveValue("new@example.com");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("keeps the old list if reloading after an add fails", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    vi.mocked(listStaff).mockRejectedValueOnce(new Error("offline"));
    await user.type(screen.getByLabelText(/^Email/), "nina@example.com");
    await user.click(screen.getByRole("button", { name: "Add staff" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Added nina@example.com");
    expect(screen.getByText("ravi@example.org", IN_LIST)).toBeInTheDocument();
  });

  it("doesn't bring back someone removed while the add was saving", async () => {
    let finishAdd = () => {};
    vi.mocked(addStaff).mockImplementationOnce(
      () => new Promise<void>((resolve) => (finishAdd = resolve)),
    );
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.type(screen.getByLabelText(/^Email/), "nina@example.com");
    await user.click(screen.getByRole("button", { name: "Add staff" }));

    // While the add is still saving, remove Ravi.
    await user.click(screen.getByRole("button", { name: "Remove ravi@example.org" }));
    await user.click(screen.getByRole("button", { name: "Remove from staff" }));
    await waitFor(() =>
      expect(screen.queryByText("ravi@example.org", IN_LIST)).not.toBeInTheDocument(),
    );

    // The add finishes, but reloading the list fails: Ravi must stay gone.
    vi.mocked(listStaff).mockRejectedValueOnce(new Error("offline"));
    await act(async () => finishAdd());
    expect(await screen.findByRole("status")).toHaveTextContent("Added nina@example.com");
    expect(screen.queryByText("ravi@example.org", IN_LIST)).not.toBeInTheDocument();
  });
});

describe("StaffAdmin: changing roles", () => {
  it("makes a coordinator an admin", async () => {
    const user = renderStaff();
    await screen.findByText("ravi@example.org", IN_LIST);
    await user.click(screen.getByRole("button", { name: "Make admin ravi@example.org" }));
    expect(addStaff).toHaveBeenCalledWith("ravi@example.org", "admin");
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Changed ravi@example.org to Admin.",
    );
    expect(row("ravi@example.org")).toHaveTextContent("Admin");
    expect(
      screen.getByRole("button", { name: "Make coordinator ravi@example.org" }),
    ).toBeInTheDocument();
  });

  it("makes an admin a coordinator", async () => {
    vi.mocked(listStaff).mockResolvedValue([me, { ...ravi, role: "admin" }]);
    const user = renderStaff();
    await user.click(
      await screen.findByRole("button", { name: "Make coordinator ravi@example.org" }),
    );
    expect(addStaff).toHaveBeenCalledWith("ravi@example.org", "coordinator");
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Changed ravi@example.org to Coordinator.",
    );
  });

  it("shows the error and keeps the old role when the change fails", async () => {
    vi.mocked(addStaff).mockRejectedValueOnce(new Error("Only admins can manage staff."));
    const user = renderStaff();
    await user.click(await screen.findByRole("button", { name: "Make admin ravi@example.org" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Only admins can manage staff.");
    expect(row("ravi@example.org")).toHaveTextContent("Coordinator");
  });
});

describe("StaffAdmin: removing staff", () => {
  it("asks first, then removes the person", async () => {
    const user = renderStaff();
    await user.click(await screen.findByRole("button", { name: "Remove ravi@example.org" }));
    const dialog = screen.getByRole("dialog", { name: "Remove from staff?" });
    expect(dialog).toHaveTextContent("ravi@example.org will no longer be able to open");

    await user.click(within(dialog).getByRole("button", { name: "Remove from staff" }));
    expect(removeStaff).toHaveBeenCalledWith("u-ravi");
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Removed ravi@example.org from staff.",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("ravi@example.org", IN_LIST)).not.toBeInTheDocument();
  });

  it("does nothing when you keep them", async () => {
    const user = renderStaff();
    await user.click(await screen.findByRole("button", { name: "Remove ravi@example.org" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(removeStaff).not.toHaveBeenCalled();
    expect(screen.getByText("ravi@example.org", IN_LIST)).toBeInTheDocument();
  });

  it("shows the error in the dialog when removing fails", async () => {
    vi.mocked(removeStaff).mockRejectedValueOnce(new Error("You can't change your own role."));
    const user = renderStaff();
    await user.click(await screen.findByRole("button", { name: "Remove ravi@example.org" }));
    await user.click(screen.getByRole("button", { name: "Remove from staff" }));
    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByText("You can't change your own role.")).toBeInTheDocument();
    expect(screen.getByText("ravi@example.org", IN_LIST)).toBeInTheDocument();
  });
});
