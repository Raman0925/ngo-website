import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteTeamMember, listTeamMembers, saveTeamMember } from "~/features/admin/team/api";
import { TeamAdmin } from "~/features/admin/team/team-admin";
import type { TeamMemberInsert, TeamMemberRow } from "~/lib/supabase/database.types";
import type * as Media from "~/lib/supabase/media";
import { deletePhoto, uploadPhoto } from "~/lib/supabase/media";

vi.mock("~/features/admin/team/api", () => ({
  listTeamMembers: vi.fn(),
  saveTeamMember: vi.fn(),
  deleteTeamMember: vi.fn(),
}));
// Keep the real photo checks (type and size); fake the storage calls.
vi.mock("~/lib/supabase/media", async (importOriginal) => ({
  ...(await importOriginal<typeof Media>()),
  mediaUrl: (path: string) => `https://cdn.test/media/${path}`,
  uploadPhoto: vi.fn(),
  deletePhoto: vi.fn(),
}));

function makeMember(overrides: Partial<TeamMemberRow> = {}): TeamMemberRow {
  return {
    id: "m1",
    name: "Sunita Devi",
    role: "Program Lead",
    team_group: "Leadership",
    bio: "Runs our learning centres.",
    photo_path: "team/sunita.jpg",
    linkedin: null,
    sort_order: 100,
    published: true,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

const sunita = makeMember();
const ravi = makeMember({
  id: "m2",
  name: "Ravi Kumar",
  role: "Treasurer",
  team_group: "Board of Trustees",
  photo_path: null,
  published: false,
});
const amit = makeMember({ id: "m3", name: "Amit Jain", role: "CEO", photo_path: null });
const meena = makeMember({
  id: "m4",
  name: "Meena Rao",
  role: "Founder",
  team_group: "Founders",
  photo_path: null,
  sort_order: 1,
});

/** Saving returns the row as the database would. */
function saveEchoes() {
  vi.mocked(saveTeamMember).mockImplementation(async (values: TeamMemberInsert, id?: string) => ({
    ...sunita,
    ...values,
    bio: values.bio ?? null,
    photo_path: values.photo_path ?? null,
    linkedin: values.linkedin ?? null,
    id: id ?? "new",
  }));
}

function renderTeam() {
  render(<TeamAdmin />);
  return userEvent.setup();
}

const photoFile = () => new File(["jpeg bytes"], "portrait.jpg", { type: "image/jpeg" });
const photoInput = () => screen.getByLabelText("Photo") as HTMLInputElement;

/** The list item for a person, found by name. */
const row = (name: string) => screen.getByRole("heading", { name }).closest("li") as HTMLElement;

/** Fill in the required fields of a new person. */
async function fillNewPerson(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^Name/), "Kiran Bala");
  await user.type(screen.getByLabelText(/^Role or title/), "Volunteer lead");
  await user.selectOptions(screen.getByLabelText(/^Group/), "Volunteers");
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listTeamMembers).mockResolvedValue([sunita, ravi, amit, meena]);
  vi.mocked(deletePhoto).mockResolvedValue();
  // jsdom has no object URLs (used for the photo preview).
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("TeamAdmin: list", () => {
  it("shows a loading message first", () => {
    vi.mocked(listTeamMembers).mockReturnValue(new Promise(() => {}));
    renderTeam();
    expect(screen.getByText("Loading the team…")).toBeInTheDocument();
  });

  it("groups people like the public page, ordered by number then name", async () => {
    renderTeam();
    await screen.findByRole("heading", { name: "Sunita Devi" });
    const groups = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(groups).toEqual(["Founders (1)", "Leadership (2)", "Board of Trustees (1)"]);
    const names = screen.getAllByRole("heading", { level: 4 }).map((h) => h.textContent);
    expect(names).toEqual(["Meena Rao", "Amit Jain", "Sunita Devi", "Ravi Kumar"]);
  });

  it("shows each person's role, and Hidden when not on the website", async () => {
    renderTeam();
    await screen.findByRole("heading", { name: "Ravi Kumar" });
    expect(row("Ravi Kumar")).toHaveTextContent("Treasurer");
    expect(row("Ravi Kumar")).toHaveTextContent("Hidden");
    expect(row("Sunita Devi")).not.toHaveTextContent("Hidden");
  });

  it("shows the photo when there is one, otherwise initials", async () => {
    renderTeam();
    await screen.findByRole("heading", { name: "Sunita Devi" });
    const photo = row("Sunita Devi").querySelector("img");
    expect(photo).toHaveAttribute("src", "https://cdn.test/media/team/sunita.jpg");
    expect(row("Ravi Kumar").querySelector("img")).toBeNull();
    expect(row("Ravi Kumar")).toHaveTextContent("RK");
  });

  it("says so when no one has been added", async () => {
    vi.mocked(listTeamMembers).mockResolvedValue([]);
    renderTeam();
    expect(await screen.findByText(/No one added yet/)).toBeInTheDocument();
  });

  it("shows a load error with a retry button", async () => {
    vi.mocked(listTeamMembers).mockRejectedValueOnce(
      new Error("Could not load the team. Please try again."),
    );
    const user = renderTeam();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the team.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Sunita Devi" })).toBeInTheDocument();
  });
});

describe("TeamAdmin: adding", () => {
  it("adds a person without a photo, with order 100 by default", async () => {
    saveEchoes();
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));

    expect(screen.getByRole("heading", { name: "Add a person" })).toHaveFocus();
    expect(screen.getByLabelText(/^Order/)).toHaveValue(100);
    expect(screen.getByText(/Lower numbers show first/)).toBeInTheDocument();
    expect(screen.getByLabelText("Show on the website")).toBeChecked();
    await fillNewPerson(user);
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(uploadPhoto).not.toHaveBeenCalled();
    expect(saveTeamMember).toHaveBeenCalledWith(
      {
        name: "Kiran Bala",
        role: "Volunteer lead",
        team_group: "Volunteers",
        bio: null,
        linkedin: null,
        sort_order: 100,
        published: true,
        photo_path: null,
      },
      undefined,
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Saved Kiran Bala.");
    expect(screen.getByRole("heading", { name: "Team" })).toHaveFocus();
    expect(screen.getByRole("heading", { name: "Volunteers (1)" })).toBeInTheDocument();
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("previews the chosen photo, uploads it on save and shows progress", async () => {
    saveEchoes();
    let finishUpload: (path: string) => void = () => {};
    vi.mocked(uploadPhoto).mockReturnValue(
      new Promise((resolve) => {
        finishUpload = resolve;
      }),
    );
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    await fillNewPerson(user);

    expect(photoInput()).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    const file = photoFile();
    await user.upload(photoInput(), file);
    expect(screen.getByRole("img", { name: "Preview of the new photo" })).toHaveAttribute(
      "src",
      "blob:preview",
    );

    await user.click(screen.getByRole("button", { name: "Save person" }));
    expect(await screen.findByText("Uploading photo…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save person" })).toBeDisabled();
    expect(uploadPhoto).toHaveBeenCalledWith(file, "team");
    expect(saveTeamMember).not.toHaveBeenCalled();

    finishUpload("team/new.jpg");
    expect(await screen.findByRole("status")).toHaveTextContent("Saved Kiran Bala.");
    expect(saveTeamMember).toHaveBeenCalledWith(
      expect.objectContaining({ photo_path: "team/new.jpg" }),
      undefined,
    );
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("forgets a chosen photo after Remove photo", async () => {
    saveEchoes();
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    await fillNewPerson(user);
    await user.upload(photoInput(), photoFile());
    await user.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved Kiran Bala.");
    expect(uploadPhoto).not.toHaveBeenCalled();
    expect(saveTeamMember).toHaveBeenCalledWith(
      expect.objectContaining({ photo_path: null }),
      undefined,
    );
  });

  it("refuses a file that isn't a JPG, PNG or WebP photo", async () => {
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    const gif = new File(["gif"], "anim.gif", { type: "image/gif" });
    fireEvent.change(photoInput(), { target: { files: [gif] } });
    expect(await screen.findByText("Choose a JPG, PNG or WebP photo.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it("shows plain-words errors and doesn't save an invalid person", async () => {
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    await user.type(screen.getByLabelText(/^Name/), "K");
    await user.type(screen.getByLabelText(/^LinkedIn link/), "linkedin.com/in/k");
    const order = screen.getByLabelText(/^Order/);
    await user.clear(order);
    await user.type(order, "20000");
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByText("At least 2 characters")).toBeInTheDocument();
    expect(screen.getByText(/What do they do/)).toBeInTheDocument();
    expect(screen.getByText("Paste a link that starts with https://")).toBeInTheDocument();
    expect(screen.getByText("Enter a number from 0 to 10000")).toBeInTheDocument();
    expect(saveTeamMember).not.toHaveBeenCalled();
    expect(uploadPhoto).not.toHaveBeenCalled();
  });

  it("shows the upload error and doesn't save", async () => {
    vi.mocked(uploadPhoto).mockRejectedValue(
      new Error("Could not upload the photo. Please try again."),
    );
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    await fillNewPerson(user);
    await user.upload(photoInput(), photoFile());
    await user.click(screen.getByRole("button", { name: "Save person" }));

    const error = await screen.findByText("Could not upload the photo. Please try again.");
    expect(error).toHaveAttribute("role", "alert");
    expect(error).toHaveFocus();
    expect(saveTeamMember).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save person" })).toBeEnabled();
    expect(screen.queryByText("Uploading photo…")).not.toBeInTheDocument();
  });

  it("removes the just-uploaded photo again when saving the person fails", async () => {
    vi.mocked(uploadPhoto).mockResolvedValue("team/new.jpg");
    vi.mocked(saveTeamMember).mockRejectedValue(
      new Error("Could not save this person. Please try again."),
    );
    const user = renderTeam();
    await user.click(await screen.findByRole("button", { name: "Add a person" }));
    await fillNewPerson(user);
    await user.upload(photoInput(), photoFile());
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByText("Could not save this person. Please try again.")).toHaveFocus();
    expect(deletePhoto).toHaveBeenCalledWith("team/new.jpg");
    expect(screen.getByRole("heading", { name: "Add a person" })).toBeInTheDocument();
  });
});

describe("TeamAdmin: editing", () => {
  async function editSunita(user: ReturnType<typeof userEvent.setup>) {
    await screen.findByRole("heading", { name: "Sunita Devi" });
    await user.click(screen.getByRole("button", { name: "Edit Sunita Devi" }));
  }

  it("fills in the current details and photo", async () => {
    const user = renderTeam();
    await editSunita(user);
    expect(screen.getByRole("heading", { name: "Edit person" })).toHaveFocus();
    expect(screen.getByLabelText(/^Name/)).toHaveValue("Sunita Devi");
    expect(screen.getByLabelText(/^Group/)).toHaveValue("Leadership");
    expect(screen.getByLabelText(/^Short bio/)).toHaveValue("Runs our learning centres.");
    expect(screen.getByRole("img", { name: "Current photo" })).toHaveAttribute(
      "src",
      "https://cdn.test/media/team/sunita.jpg",
    );
  });

  it("keeps the photo when it isn't changed", async () => {
    saveEchoes();
    const user = renderTeam();
    await editSunita(user);
    await user.clear(screen.getByLabelText(/^Role or title/));
    await user.type(screen.getByLabelText(/^Role or title/), "Head of Programs");
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved Sunita Devi.");
    expect(saveTeamMember).toHaveBeenCalledWith(
      expect.objectContaining({ role: "Head of Programs", photo_path: "team/sunita.jpg" }),
      "m1",
    );
    expect(uploadPhoto).not.toHaveBeenCalled();
    expect(deletePhoto).not.toHaveBeenCalled();
    expect(row("Sunita Devi")).toHaveTextContent("Head of Programs");
  });

  it("replaces the photo, deleting the old one after the save", async () => {
    saveEchoes();
    vi.mocked(uploadPhoto).mockResolvedValue("team/new.jpg");
    const user = renderTeam();
    await editSunita(user);
    await user.upload(photoInput(), photoFile());
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved Sunita Devi.");
    expect(saveTeamMember).toHaveBeenCalledWith(
      expect.objectContaining({ photo_path: "team/new.jpg" }),
      "m1",
    );
    expect(deletePhoto).toHaveBeenCalledWith("team/sunita.jpg");
    expect(deletePhoto).toHaveBeenCalledTimes(1);
    // The old photo is only deleted once the database points at the new one.
    expect(vi.mocked(saveTeamMember).mock.invocationCallOrder[0]!).toBeLessThan(
      vi.mocked(deletePhoto).mock.invocationCallOrder[0]!,
    );
  });

  it("removes the photo, showing initials instead", async () => {
    saveEchoes();
    const user = renderTeam();
    await editSunita(user);
    await user.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(screen.queryByRole("img", { name: "Current photo" })).not.toBeInTheDocument();
    expect(screen.getByText(/The photo will be removed when you save/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved Sunita Devi.");
    expect(saveTeamMember).toHaveBeenCalledWith(
      expect.objectContaining({ photo_path: null }),
      "m1",
    );
    expect(deletePhoto).toHaveBeenCalledWith("team/sunita.jpg");
    expect(row("Sunita Devi").querySelector("img")).toBeNull();
  });

  it("keeps the old photo when the save fails", async () => {
    vi.mocked(saveTeamMember).mockRejectedValue(
      new Error("Could not save this person. Please try again."),
    );
    const user = renderTeam();
    await editSunita(user);
    await user.click(screen.getByRole("button", { name: "Remove photo" }));
    await user.click(screen.getByRole("button", { name: "Save person" }));

    expect(await screen.findByText("Could not save this person. Please try again.")).toBeVisible();
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("says when a saved person is hidden", async () => {
    saveEchoes();
    const user = renderTeam();
    await editSunita(user);
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Save person" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Saved Sunita Devi. Hidden — not on the website.",
    );
    expect(row("Sunita Devi")).toHaveTextContent("Hidden");
  });

  it("Cancel goes back to the list without saving", async () => {
    const user = renderTeam();
    await editSunita(user);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Team" })).toHaveFocus();
    expect(saveTeamMember).not.toHaveBeenCalled();
  });
});

describe("TeamAdmin: deleting", () => {
  it("asks first, then deletes the person and their photo", async () => {
    vi.mocked(deleteTeamMember).mockResolvedValue();
    const user = renderTeam();
    await screen.findByRole("heading", { name: "Sunita Devi" });
    await user.click(screen.getByRole("button", { name: "Delete Sunita Devi" }));

    const dialog = screen.getByRole("dialog", { name: "Delete this person?" });
    expect(dialog).toHaveTextContent("Sunita Devi and their photo will be deleted for good.");
    expect(deleteTeamMember).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "Delete person" }));
    expect(deleteTeamMember).toHaveBeenCalledWith("m1");
    expect(await screen.findByRole("status")).toHaveTextContent("Deleted Sunita Devi.");
    expect(deletePhoto).toHaveBeenCalledWith("team/sunita.jpg");
    expect(screen.queryByRole("heading", { name: "Sunita Devi" })).not.toBeInTheDocument();
  });

  it("doesn't touch storage when the person had no photo", async () => {
    vi.mocked(deleteTeamMember).mockResolvedValue();
    const user = renderTeam();
    await screen.findByRole("heading", { name: "Ravi Kumar" });
    await user.click(screen.getByRole("button", { name: "Delete Ravi Kumar" }));
    await user.click(screen.getByRole("button", { name: "Delete person" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Deleted Ravi Kumar.");
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it("Keep it closes the dialog without deleting", async () => {
    const user = renderTeam();
    await screen.findByRole("heading", { name: "Sunita Devi" });
    await user.click(screen.getByRole("button", { name: "Delete Sunita Devi" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteTeamMember).not.toHaveBeenCalled();
  });

  it("shows the error in the dialog and keeps the photo when deleting fails", async () => {
    vi.mocked(deleteTeamMember).mockRejectedValue(
      new Error("Could not delete this person. Please try again."),
    );
    const user = renderTeam();
    await screen.findByRole("heading", { name: "Sunita Devi" });
    await user.click(screen.getByRole("button", { name: "Delete Sunita Devi" }));
    await user.click(screen.getByRole("button", { name: "Delete person" }));
    expect(
      await screen.findByText("Could not delete this person. Please try again."),
    ).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(deletePhoto).not.toHaveBeenCalled();
  });
});
