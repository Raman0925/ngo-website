import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addGalleryPhoto,
  deleteGalleryPhoto,
  listGalleryPhotos,
  updateGalleryPhoto,
} from "~/features/admin/gallery/api";
import { GalleryAdmin } from "~/features/admin/gallery/gallery-admin";
import type { GalleryPhoto } from "~/lib/supabase/database.types";
import type * as media from "~/lib/supabase/media";

vi.mock("~/features/admin/gallery/api", () => ({
  listGalleryPhotos: vi.fn(),
  addGalleryPhoto: vi.fn(),
  updateGalleryPhoto: vi.fn(),
  deleteGalleryPhoto: vi.fn(),
}));
vi.mock("~/lib/supabase/media", async (importOriginal) => ({
  ...(await importOriginal<typeof media>()),
  mediaUrl: (path: string) => `https://cdn.test/${path}`,
}));

function makePhoto(overrides: Partial<GalleryPhoto> = {}): GalleryPhoto {
  return {
    id: "p1",
    photo_path: "gallery/p1.jpg",
    album: "Environment",
    caption: "Planting neem saplings",
    published: true,
    created_by: null,
    created_at: "2026-12-05T10:00:00Z",
    ...overrides,
  };
}

const newest = makePhoto();
const hidden = makePhoto({
  id: "p2",
  photo_path: "gallery/p2.jpg",
  album: "Health",
  caption: "Eye check-up camp",
  published: false,
  created_at: "2026-12-01T10:00:00Z",
});

function renderGallery() {
  render(<GalleryAdmin />);
  return userEvent.setup({ applyAccept: false });
}

/** The card for a photo, found by its caption. */
const card = (caption: string) => screen.getByText(caption, { selector: "p" }).closest("li")!;
const uploadForm = () => screen.getByRole("form", { name: "Upload a photo" });

beforeEach(() => {
  vi.clearAllMocks();
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  vi.mocked(listGalleryPhotos).mockResolvedValue([newest, hidden]);
});

describe("GalleryAdmin: list", () => {
  it("explains that built-in photos stay as they are", async () => {
    renderGallery();
    expect(screen.getByRole("heading", { name: "Gallery photos" })).toBeInTheDocument();
    expect(
      screen.getByText(/photos already built into the website stay as they are/),
    ).toBeVisible();
    await screen.findByText("Planting neem saplings", { selector: "p" });
  });

  it("shows a loading message, then the uploaded photos in the order given (newest first)", async () => {
    renderGallery();
    expect(screen.getByText("Loading photos…")).toBeInTheDocument();
    const heading = await screen.findByRole("heading", { name: "Uploaded photos (2)" });
    const list = within(heading.parentElement!).getByRole("list");
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Planting neem saplings");
    expect(items[1]).toHaveTextContent("Eye check-up camp");
  });

  it("shows the thumbnail, album and a Hidden badge only for hidden photos", async () => {
    renderGallery();
    await screen.findByText("Eye check-up camp", { selector: "p" });
    const hiddenCard = card("Eye check-up camp");
    expect(within(hiddenCard).getByText("Hidden")).toBeInTheDocument();
    expect(hiddenCard).toHaveTextContent("Health");
    expect(hiddenCard.querySelector("img")).toHaveAttribute(
      "src",
      "https://cdn.test/gallery/p2.jpg",
    );
    expect(within(card("Planting neem saplings")).queryByText("Hidden")).not.toBeInTheDocument();
  });

  it("names each button after its photo", async () => {
    renderGallery();
    expect(
      await screen.findByRole("button", { name: "Edit Eye check-up camp" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Delete Planting neem saplings" }),
    ).toBeInTheDocument();
  });

  it("says when nothing has been uploaded yet", async () => {
    vi.mocked(listGalleryPhotos).mockResolvedValue([]);
    renderGallery();
    expect(await screen.findByText("No photos uploaded yet.")).toBeInTheDocument();
  });

  it("shows a load error with a retry button, and still allows uploads", async () => {
    vi.mocked(listGalleryPhotos).mockRejectedValueOnce(
      new Error("Could not load the photos. Please try again."),
    );
    const user = renderGallery();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not load the photos. Please try again.");
    expect(uploadForm()).toBeInTheDocument();
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(
      await screen.findByText("Planting neem saplings", { selector: "p" }),
    ).toBeInTheDocument();
  });
});

describe("GalleryAdmin: uploading", () => {
  async function fillUpload(user: ReturnType<typeof userEvent.setup>, caption: string) {
    const file = new File(["x"], "camp.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText(/^Photo/), file);
    await user.type(screen.getByLabelText(/^Caption/), caption);
    return file;
  }

  it("uploads, puts the photo first in the list, resets the form and announces it", async () => {
    const saved = makePhoto({ id: "p3", caption: "Road safety rally", album: "Events" });
    vi.mocked(addGalleryPhoto).mockResolvedValue(saved);
    const user = renderGallery();
    await screen.findByText("Planting neem saplings", { selector: "p" });

    const file = await fillUpload(user, "Road safety rally");
    await user.selectOptions(screen.getByLabelText(/^Album/), "Events");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));

    expect(addGalleryPhoto).toHaveBeenCalledWith(file, {
      caption: "Road safety rally",
      album: "Events",
      published: true,
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Photo added. It's now on the gallery page.",
    );
    expect(screen.getByRole("heading", { name: "Uploaded photos (3)" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Road safety rally");
    expect(screen.getByLabelText(/^Caption/)).toHaveValue("");
    expect(screen.getByLabelText(/^Album/)).toHaveValue("Environment");
    expect(screen.getByRole("heading", { name: "Gallery photos" })).toHaveFocus();
  });

  it("says when an uploaded photo is hidden", async () => {
    vi.mocked(addGalleryPhoto).mockResolvedValue(makePhoto({ id: "p3", published: false }));
    const user = renderGallery();
    await fillUpload(user, "Quiet photo");
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(addGalleryPhoto).toHaveBeenCalledWith(expect.any(File), {
      caption: "Quiet photo",
      album: "Environment",
      published: false,
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Photo saved. It's hidden from the website for now.",
    );
  });

  it("doesn't upload the wrong kind of file", async () => {
    const user = renderGallery();
    await user.upload(
      screen.getByLabelText(/^Photo/),
      new File(["x"], "doc.pdf", { type: "application/pdf" }),
    );
    await user.type(screen.getByLabelText(/^Caption/), "A document");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(screen.getByText("Choose a JPG, PNG or WebP photo.")).toBeInTheDocument();
    expect(addGalleryPhoto).not.toHaveBeenCalled();
  });

  it("shows the upload error and keeps the form filled in", async () => {
    vi.mocked(addGalleryPhoto).mockRejectedValue(
      new Error("Could not save the photo. Your account isn't allowed to do this."),
    );
    const user = renderGallery();
    await screen.findByText("Planting neem saplings", { selector: "p" });
    await fillUpload(user, "Road safety rally");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(await within(uploadForm()).findByRole("alert")).toHaveTextContent(
      "Could not save the photo. Your account isn't allowed to do this.",
    );
    expect(screen.getByLabelText(/^Caption/)).toHaveValue("Road safety rally");
    expect(screen.getByRole("heading", { name: "Uploaded photos (2)" })).toBeInTheDocument();
  });
});

describe("GalleryAdmin: editing", () => {
  it("opens the edit form for a photo, saves and returns to the list", async () => {
    const saved = { ...hidden, caption: "Eye camp in Sector 4", published: true };
    vi.mocked(updateGalleryPhoto).mockResolvedValue(saved);
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Edit Eye check-up camp" }));

    expect(screen.getByRole("heading", { name: "Edit photo" })).toHaveFocus();
    expect(screen.queryByLabelText(/^Photo/)).not.toBeInTheDocument();
    expect(screen.getByAltText("The photo being edited")).toHaveAttribute(
      "src",
      "https://cdn.test/gallery/p2.jpg",
    );
    const caption = screen.getByLabelText(/^Caption/);
    await user.clear(caption);
    await user.type(caption, "Eye camp in Sector 4");
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Save photo" }));

    expect(updateGalleryPhoto).toHaveBeenCalledWith("p2", {
      caption: "Eye camp in Sector 4",
      album: "Health",
      published: true,
    });
    expect(await screen.findByRole("status")).toHaveTextContent("Saved “Eye camp in Sector 4”.");
    expect(screen.getByRole("heading", { name: "Gallery photos" })).toHaveFocus();
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveTextContent("Eye camp in Sector 4");
    expect(within(items[1]!).queryByText("Hidden")).not.toBeInTheDocument();
  });

  it("keeps the edit form open with the error when saving fails", async () => {
    vi.mocked(updateGalleryPhoto).mockRejectedValue(
      new Error("Could not save the photo. Please try again."),
    );
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Edit Eye check-up camp" }));
    await user.click(screen.getByRole("button", { name: "Save photo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save the photo. Please try again.",
    );
    expect(screen.getByRole("heading", { name: "Edit photo" })).toBeInTheDocument();
  });

  it("goes back to the list on Cancel without saving", async () => {
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Edit Eye check-up camp" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "Gallery photos" })).toHaveFocus();
    expect(updateGalleryPhoto).not.toHaveBeenCalled();
    expect(screen.getByText("Eye check-up camp", { selector: "p" })).toBeInTheDocument();
  });
});

describe("GalleryAdmin: deleting", () => {
  it("asks first, then deletes the photo and announces it", async () => {
    vi.mocked(deleteGalleryPhoto).mockResolvedValue();
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Delete Eye check-up camp" }));

    const dialog = screen.getByRole("dialog", { name: "Delete this photo?" });
    expect(dialog).toHaveTextContent("“Eye check-up camp” will be removed from the website");
    await user.click(within(dialog).getByRole("button", { name: "Delete photo" }));

    expect(deleteGalleryPhoto).toHaveBeenCalledWith(hidden);
    expect(await screen.findByRole("status")).toHaveTextContent("Deleted “Eye check-up camp”.");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Eye check-up camp", { selector: "p" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Uploaded photos (1)" })).toBeInTheDocument();
  });

  it("keeps the photo when you choose to keep it", async () => {
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Delete Eye check-up camp" }));
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(deleteGalleryPhoto).not.toHaveBeenCalled();
    expect(screen.getByText("Eye check-up camp", { selector: "p" })).toBeInTheDocument();
  });

  it("shows the error in the dialog when deleting fails", async () => {
    vi.mocked(deleteGalleryPhoto).mockRejectedValue(
      new Error("Could not delete the photo. Please reload and try again."),
    );
    const user = renderGallery();
    await user.click(await screen.findByRole("button", { name: "Delete Eye check-up camp" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete photo" }));
    expect(
      await within(dialog).findByText("Could not delete the photo. Please reload and try again."),
    ).toBeInTheDocument();
    expect(screen.getByText("Eye check-up camp", { selector: "p" })).toBeInTheDocument();
  });
});
