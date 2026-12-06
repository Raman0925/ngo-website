import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PhotoForm } from "~/features/admin/gallery/photo-form";
import {
  emptyPhotoForm,
  photoFormSchema,
  photoToForm,
  type PhotoFormData,
  type PhotoFormInput,
} from "~/features/admin/gallery/photo-form-schema";
import type { GalleryPhoto } from "~/lib/supabase/database.types";

const photo: GalleryPhoto = {
  id: "p1",
  photo_path: "gallery/abc.jpg",
  album: "Health",
  caption: "Free eye check-up camp",
  published: false,
  created_by: null,
  created_at: "2026-12-05T10:00:00Z",
};

const jpg = () => new File(["x"], "camp.jpg", { type: "image/jpeg" });

beforeEach(() => {
  // jsdom has no object URLs; the form uses one for the preview.
  URL.createObjectURL = vi.fn(() => "blob:preview-1");
  URL.revokeObjectURL = vi.fn();
});

describe("photoFormSchema", () => {
  it("accepts a valid photo and trims the caption", () => {
    const parsed = photoFormSchema.parse({
      caption: "  Planting neem saplings  ",
      album: "Environment",
      published: true,
    });
    expect(parsed.caption).toBe("Planting neem saplings");
  });

  it.each([
    ["ab", "At least 3 characters"],
    ["   ab   ", "At least 3 characters"],
    ["x".repeat(161), "Up to 160 characters"],
  ])("rejects the caption %j", (caption, message) => {
    const result = photoFormSchema.safeParse({ caption, album: "Health", published: true });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it("allows exactly 160 characters", () => {
    const caption = "x".repeat(160);
    expect(photoFormSchema.safeParse({ caption, album: "Health", published: true }).success).toBe(
      true,
    );
  });

  it("rejects an unknown album in plain words", () => {
    const result = photoFormSchema.safeParse({ caption: "Camp", album: "Sports", published: true });
    expect(result.error?.issues[0]?.message).toBe("Pick an album");
  });

  it("starts new uploads in Environment, shown on the website", () => {
    expect(emptyPhotoForm()).toEqual({ caption: "", album: "Environment", published: true });
  });

  it("maps a photo to the form and back", () => {
    const form = photoToForm(photo);
    expect(form).toEqual({ caption: photo.caption, album: "Health", published: false });
    // The parsed form is exactly the columns to save.
    expect(photoFormSchema.parse(form)).toEqual(form);
  });
});

function renderForm(options: { edit?: boolean; initialValues?: PhotoFormInput } = {}) {
  const onSave = vi.fn<(data: PhotoFormData, file: File | null) => Promise<void>>(async () => {});
  const onCancel = vi.fn();
  render(
    <PhotoForm
      title={options.edit ? "Edit photo" : "Upload a photo"}
      initialValues={options.initialValues ?? emptyPhotoForm()}
      existingPhotoUrl={options.edit ? "https://cdn.test/gallery/abc.jpg" : undefined}
      onSave={onSave}
      onCancel={options.edit ? onCancel : undefined}
    />,
  );
  return { onSave, onCancel, user: userEvent.setup({ applyAccept: false }) };
}

describe("PhotoForm: new upload", () => {
  it("labels every field and explains the caption doubles as alt text", () => {
    renderForm();
    expect(screen.getByLabelText(/^Photo/)).toHaveAttribute(
      "accept",
      "image/jpeg,image/png,image/webp",
    );
    expect(screen.getByLabelText(/^Caption/)).toHaveAccessibleDescription(
      /read out to people using screen readers/,
    );
    expect(screen.getByLabelText(/^Album/)).toHaveValue("Environment");
    expect(screen.getByLabelText("Show on the website")).toBeChecked();
    expect(screen.getByRole("option", { name: "Education" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });

  it("shows every problem at once and saves nothing", async () => {
    const { onSave, user } = renderForm();
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(await screen.findByText("Choose a photo to upload.")).toBeInTheDocument();
    expect(screen.getByText("At least 3 characters")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Photo/)).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("needs a photo even when the caption is fine", async () => {
    const { onSave, user } = renderForm();
    await user.type(screen.getByLabelText(/^Caption/), "Health camp in Sector 4");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(await screen.findByText("Choose a photo to upload.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("refuses the wrong kind of file before uploading", async () => {
    const { onSave, user } = renderForm();
    const gif = new File(["x"], "funny.gif", { type: "image/gif" });
    await user.upload(screen.getByLabelText(/^Photo/), gif);
    expect(screen.getByText("Choose a JPG, PNG or WebP photo.")).toBeInTheDocument();
    expect(screen.queryByAltText("Preview of the chosen photo")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Caption/), "Health camp in Sector 4");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(screen.getByText("Choose a JPG, PNG or WebP photo.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("refuses a photo that's too large", async () => {
    const { user } = renderForm();
    const huge = new File(["x"], "huge.jpg", { type: "image/jpeg" });
    Object.defineProperty(huge, "size", { value: 16 * 1024 * 1024 });
    await user.upload(screen.getByLabelText(/^Photo/), huge);
    expect(screen.getByText("That photo is too large (over 15 MB).")).toBeInTheDocument();
  });

  it("previews the chosen photo and clears an earlier file error", async () => {
    const { user } = renderForm();
    await user.upload(
      screen.getByLabelText(/^Photo/),
      new File(["x"], "a.gif", { type: "image/gif" }),
    );
    await user.upload(screen.getByLabelText(/^Photo/), jpg());
    expect(screen.getByAltText("Preview of the chosen photo")).toHaveAttribute(
      "src",
      "blob:preview-1",
    );
    expect(screen.queryByText("Choose a JPG, PNG or WebP photo.")).not.toBeInTheDocument();
  });

  it("frees the previous preview when another photo is chosen", async () => {
    const { user } = renderForm();
    await user.upload(screen.getByLabelText(/^Photo/), jpg());
    await user.upload(screen.getByLabelText(/^Photo/), jpg());
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview-1");
  });

  it("saves the file with the trimmed details", async () => {
    const { onSave, user } = renderForm();
    const file = jpg();
    await user.upload(screen.getByLabelText(/^Photo/), file);
    await user.type(screen.getByLabelText(/^Caption/), "  Eye check-up camp  ");
    await user.selectOptions(screen.getByLabelText(/^Album/), "Health");
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(onSave).toHaveBeenCalledWith(
      { caption: "Eye check-up camp", album: "Health", published: false },
      file,
    );
  });

  it("shows Uploading… and disables the button while busy", async () => {
    const { onSave, user } = renderForm();
    let finish = () => {};
    onSave.mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)));
    await user.upload(screen.getByLabelText(/^Photo/), jpg());
    await user.type(screen.getByLabelText(/^Caption/), "Eye check-up camp");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    expect(await screen.findByRole("button", { name: "Uploading…" })).toBeDisabled();
    finish();
    expect(await screen.findByRole("button", { name: "Upload photo" })).toBeEnabled();
  });

  it("shows a save error as an alert and keeps what was typed", async () => {
    const { onSave, user } = renderForm();
    onSave.mockRejectedValue(new Error("Could not upload the photo. Please try again."));
    await user.upload(screen.getByLabelText(/^Photo/), jpg());
    await user.type(screen.getByLabelText(/^Caption/), "Eye check-up camp");
    await user.click(screen.getByRole("button", { name: "Upload photo" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not upload the photo. Please try again.");
    expect(alert).toHaveFocus();
    expect(screen.getByLabelText(/^Caption/)).toHaveValue("Eye check-up camp");
  });
});

describe("PhotoForm: editing", () => {
  it("shows the photo but no file picker, with the saved details filled in", () => {
    renderForm({ edit: true, initialValues: photoToForm(photo) });
    expect(screen.queryByLabelText(/^Photo/)).not.toBeInTheDocument();
    expect(screen.getByAltText("The photo being edited")).toHaveAttribute(
      "src",
      "https://cdn.test/gallery/abc.jpg",
    );
    expect(screen.getByLabelText(/^Caption/)).toHaveValue(photo.caption);
    expect(screen.getByLabelText(/^Album/)).toHaveValue("Health");
    expect(screen.getByLabelText("Show on the website")).not.toBeChecked();
  });

  it("saves the changes without a file", async () => {
    const { onSave, user } = renderForm({ edit: true, initialValues: photoToForm(photo) });
    await user.click(screen.getByLabelText("Show on the website"));
    await user.click(screen.getByRole("button", { name: "Save photo" }));
    expect(onSave).toHaveBeenCalledWith(
      { caption: photo.caption, album: "Health", published: true },
      null,
    );
  });

  it("validates the caption", async () => {
    const { onSave, user } = renderForm({ edit: true, initialValues: photoToForm(photo) });
    await user.clear(screen.getByLabelText(/^Caption/));
    await user.click(screen.getByRole("button", { name: "Save photo" }));
    expect(await screen.findByText("At least 3 characters")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("can be cancelled", async () => {
    const { onCancel, user } = renderForm({ edit: true, initialValues: photoToForm(photo) });
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
  });
});
