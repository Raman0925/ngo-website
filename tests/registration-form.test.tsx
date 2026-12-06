import type { User } from "@supabase/supabase-js";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { myLatestRegistration, registerForDrive } from "~/features/drives/api";
import { RegistrationForm } from "~/features/drives/registration-form";

vi.mock("~/features/drives/api", () => ({
  registerForDrive: vi.fn(),
  myLatestRegistration: vi.fn(),
}));
const mockRegister = vi.mocked(registerForDrive);
const mockLatest = vi.mocked(myLatestRegistration);

const signedInUser = {
  id: "user-1",
  user_metadata: { full_name: "Asha Rani" },
} as unknown as User;

function renderForm(user: User | null = null, spotsLeft: number | null = null) {
  const onRegistered = vi.fn();
  const utils = render(
    <MemoryRouter>
      <RegistrationForm
        driveId="d1"
        spotsLeft={spotsLeft}
        user={user}
        onRegistered={onRegistered}
      />
    </MemoryRouter>,
  );
  return { ...utils, onRegistered };
}

async function fillIn({ name = "Asha", phone = "98765 43210", area = "", people = "" } = {}) {
  const user = userEvent.setup();
  if (name) await user.type(screen.getByLabelText(/your name/i), name);
  if (phone) await user.type(screen.getByLabelText(/mobile number/i), phone);
  if (area) await user.type(screen.getByLabelText(/your area/i), area);
  if (people) await user.selectOptions(screen.getByLabelText(/how many people/i), people);
  return user;
}

beforeEach(() => {
  mockRegister.mockReset();
  mockLatest.mockReset();
});

describe("RegistrationForm", () => {
  it("shows what's missing and doesn't submit an empty form", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByText("Please enter your name")).toBeInTheDocument();
    expect(screen.getByText("Enter a 10-digit Indian mobile number")).toBeInTheDocument();
    expect(screen.getByLabelText(/your name/i)).toHaveAttribute("aria-invalid", "true");
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("rejects a number that isn't an Indian mobile", async () => {
    renderForm();
    const user = await fillIn({ phone: "12345" });
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByText("Enter a 10-digit Indian mobile number")).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("registers with the visitor's details", async () => {
    mockRegister.mockResolvedValue("reg-1");
    const { onRegistered } = renderForm();
    const user = await fillIn({ area: "Sector 4", people: "3" });
    await user.click(screen.getByRole("button", { name: "Register" }));

    const expected = { name: "Asha", phone: "98765 43210", area: "Sector 4", partySize: 3 };
    await waitFor(() => expect(onRegistered).toHaveBeenCalledWith(expected));
    expect(mockRegister).toHaveBeenCalledWith("d1", expected);
  });

  // The full list of codes is covered in drives-shared.test.ts.
  it.each([
    ["drive_full", "Sorry, this drive is full. Please pick another one."],
    ["network down", "Something went wrong. Please try again, or message us on WhatsApp."],
  ])("explains the %s error and moves focus to it", async (code, message) => {
    mockRegister.mockRejectedValue({ message: code });
    const { onRegistered } = renderForm();
    const user = await fillIn();
    await user.click(screen.getByRole("button", { name: "Register" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(message);
    await waitFor(() => expect(alert).toHaveFocus());
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it("offers up to 10 people when the drive has room", () => {
    renderForm(null, null);
    const select = screen.getByLabelText(/how many people/i);
    expect(within(select).getAllByRole("option")).toHaveLength(10);
    expect(screen.queryByText(/only .* left/i)).not.toBeInTheDocument();
  });

  it("limits the party size to the spots left", () => {
    renderForm(null, 3);
    const select = screen.getByLabelText(/how many people/i);
    expect(
      within(select)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Just me", "2", "3"]);
    expect(screen.getByText("Only 3 spots left")).toBeInTheDocument();
  });

  it("explains the phone format", () => {
    renderForm();
    const phone = screen.getByLabelText(/mobile number/i);
    expect(phone).toHaveAttribute("placeholder", "98765 43210");
    expect(phone).toHaveAccessibleDescription(/10-digit mobile number/i);
  });

  it("suggests signing in to visitors who aren't signed in", () => {
    renderForm(null);
    expect(screen.getByRole("link", { name: "Sign in with Google" })).toHaveAttribute(
      "href",
      "/account",
    );
  });

  it("doesn't suggest signing in to signed-in volunteers", () => {
    mockLatest.mockResolvedValue(null);
    renderForm(signedInUser);
    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
  });

  it("quietly ignores bots that fill the hidden field", async () => {
    const { container, onRegistered } = renderForm();
    const user = await fillIn();
    const honeypot = container.querySelector<HTMLInputElement>('input[name="website"]');
    if (!honeypot) throw new Error("honeypot missing");
    await user.type(honeypot, "spam.example");
    await user.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => expect(onRegistered).toHaveBeenCalled());
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("doesn't look up saved details for visitors who aren't signed in", () => {
    renderForm(null);
    expect(mockLatest).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/your name/i)).toHaveValue("");
  });

  it("prefills the name from Google and the rest from the last registration", async () => {
    mockLatest.mockResolvedValue({ name: "Asha R.", phone: "9876543210", area: "Model Town" });
    renderForm(signedInUser);

    expect(screen.getByLabelText(/your name/i)).toHaveValue("Asha Rani");
    await waitFor(() => expect(screen.getByLabelText(/mobile number/i)).toHaveValue("9876543210"));
    expect(screen.getByLabelText(/your area/i)).toHaveValue("Model Town");
    expect(mockLatest).toHaveBeenCalledWith("user-1");
  });

  it("never overwrites what the visitor already typed", async () => {
    let resolve: (v: { name: string; phone: string; area: string }) => void = () => {};
    mockLatest.mockReturnValue(new Promise((r) => (resolve = r)));
    renderForm(signedInUser);
    await userEvent.type(screen.getByLabelText(/mobile number/i), "9123456789");

    resolve({ name: "Old name", phone: "9876543210", area: "Model Town" });
    await waitFor(() => expect(screen.getByLabelText(/your area/i)).toHaveValue("Model Town"));
    expect(screen.getByLabelText(/mobile number/i)).toHaveValue("9123456789");
    expect(screen.getByLabelText(/your name/i)).toHaveValue("Asha Rani");
  });

  it("still works if the saved details can't be loaded", async () => {
    mockLatest.mockRejectedValue(new Error("offline"));
    renderForm(signedInUser);
    await waitFor(() => expect(mockLatest).toHaveBeenCalled());
    expect(screen.getByLabelText(/mobile number/i)).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
