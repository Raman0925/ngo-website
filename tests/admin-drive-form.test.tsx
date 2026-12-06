import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DriveForm } from "~/features/admin/drive-form";
import {
  driveToForm,
  emptyDriveForm,
  type DriveFormData,
  type DriveFormInput,
} from "~/features/admin/drive-form-schema";
import { makeDrive } from "./support/admin-fixtures";

/** Renders the form. With no initial values it's a new drive; with values it's an edit. */
function renderForm(
  onSave = vi.fn<(data: DriveFormData) => Promise<void>>(async () => {}),
  initialValues?: DriveFormInput,
) {
  const onCancel = vi.fn();
  render(
    <DriveForm
      title={initialValues ? "Edit drive" : "New drive"}
      initialValues={initialValues ?? emptyDriveForm()}
      showResults={initialValues !== undefined}
      onSave={onSave}
      onCancel={onCancel}
    />,
  );
  return { onSave, onCancel, user: userEvent.setup() };
}

const save = () => screen.getByRole("button", { name: "Save drive" });

describe("DriveForm", () => {
  it("labels every field", () => {
    renderForm(undefined, driveToForm(makeDrive()));
    for (const label of [
      /^Title/,
      /^Activity/,
      /^Status/,
      /^Date/,
      /^Start time/,
      /^End time/,
      /^Place/,
      /^Meeting point/,
      /^Address/,
      /^Google Maps link/,
      /^What to bring/,
      /^Description/,
      /^Capacity/,
      /^People who came/,
      /^Saplings planted/,
      /^Summary/,
    ]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it("shows errors and doesn't save an empty form", async () => {
    const { onSave, user } = renderForm();
    await user.click(save());
    expect(await screen.findByText("At least 3 characters")).toBeInTheDocument();
    expect(screen.getByText("Pick a date")).toBeInTheDocument();
    expect(screen.getByText("Where is the drive?")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Title/)).toHaveAttribute("aria-invalid", "true");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("links an error message to its field for screen readers", async () => {
    const { user } = renderForm();
    await user.click(save());
    await screen.findByText("At least 3 characters");
    expect(screen.getByLabelText(/^Title/)).toHaveAccessibleDescription("At least 3 characters");
  });

  it("saves valid details as clean data", async () => {
    const { onSave, user } = renderForm();
    await user.type(screen.getByLabelText(/^Title/), "Clean-up at the lake");
    await user.selectOptions(screen.getByLabelText(/^Activity/), "cleanup");
    await user.type(screen.getByLabelText(/^Date/), "2026-12-20");
    await user.type(screen.getByLabelText(/^Place/), "Brahma Sarovar");
    await user.type(screen.getByLabelText(/^Capacity/), "30");
    await user.click(save());

    expect(onSave).toHaveBeenCalledOnce();
    expect(onSave.mock.calls[0]?.[0]).toMatchObject({
      title: "Clean-up at the lake",
      activity: "cleanup",
      date: "2026-12-20",
      startTime: "07:00",
      endTime: "09:00",
      place: "Brahma Sarovar",
      capacity: 30,
      status: "draft",
      address: null,
    });
  });

  it("rejects a Maps link that isn't https", async () => {
    const { onSave, user } = renderForm(undefined, driveToForm(makeDrive()));
    const maps = screen.getByLabelText(/^Google Maps link/);
    await user.clear(maps);
    await user.type(maps, "http://maps.example.com");
    await user.click(save());
    expect(await screen.findByText("Paste a link that starts with https://")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("rejects an end time before the start time", async () => {
    const values = { ...driveToForm(makeDrive()), startTime: "10:00", endTime: "08:00" };
    const { onSave, user } = renderForm(undefined, values);
    await user.click(save());
    expect(await screen.findByText("End time must be after the start time")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("starts with the drive's details when editing", () => {
    renderForm(undefined, driveToForm(makeDrive()));
    expect(screen.getByLabelText(/^Title/)).toHaveValue("Tree plantation at Sector 10 park");
    expect(screen.getByLabelText(/^Date/)).toHaveValue("2026-12-14");
    expect(screen.getByLabelText(/^Start time/)).toHaveValue("07:00");
    expect(screen.getByLabelText(/^Status/)).toHaveValue("published");
  });

  it("announces a save error and keeps the form open", async () => {
    const onSave = vi.fn(async () => {
      throw new Error("Could not save the drive: network down");
    });
    const { user } = renderForm(onSave, driveToForm(makeDrive()));
    await user.click(save());
    // Focus moves to the error so screen-reader and keyboard users notice it.
    expect(await screen.findByText("Could not save the drive: network down")).toHaveFocus();
    expect(save()).toBeEnabled();
  });

  it("hides the results fields for a new drive", () => {
    renderForm();
    expect(screen.queryByLabelText(/^People who came/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Saplings planted/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Summary/)).not.toBeInTheDocument();
  });

  it("explains what the chosen status means", async () => {
    const { user } = renderForm();
    const status = screen.getByLabelText(/^Status/);
    expect(status).toHaveAccessibleDescription("Only staff see it.");
    await user.selectOptions(status, "published");
    expect(status).toHaveAccessibleDescription("On the website; people can register.");
    await user.selectOptions(status, "cancelled");
    expect(status).toHaveAccessibleDescription(
      "Shown as cancelled. Message the registered volunteers.",
    );
    await user.selectOptions(status, "completed");
    expect(status).toHaveAccessibleDescription("Shown in Past drives with its results.");
  });

  it("disables Save and says Saving… while saving", async () => {
    let finish = () => {};
    const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { user } = renderForm(onSave, driveToForm(makeDrive()));
    await user.click(save());
    expect(await screen.findByText("Saving…")).toBeInTheDocument();
    expect(save()).toBeDisabled();
    await act(async () => finish());
    expect(save()).toBeEnabled();
  });

  it("Cancel calls onCancel without saving", async () => {
    const { onSave, onCancel, user } = renderForm();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });
});
