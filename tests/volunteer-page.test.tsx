import type { User } from "@supabase/supabase-js";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Volunteer from "~/app/routes/volunteer";
import { listMyRegistrations } from "~/features/account/api";
import type * as AccountApi from "~/features/account/api";
import { useAuth } from "~/features/auth/use-auth";
import {
  listPastDrives,
  listUpcomingDrives,
  registerForDrive,
  spotsTaken,
} from "~/features/drives/api";
import { getSupabase, type Supabase } from "~/lib/supabase/client";
import { makeDrive } from "./support/fake-supabase";
import { render, screen, within } from "./support/render";

vi.mock("~/lib/supabase/client", () => ({ getSupabase: vi.fn() }));
vi.mock("~/features/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("~/features/drives/api", () => ({
  listUpcomingDrives: vi.fn(),
  listPastDrives: vi.fn(),
  spotsTaken: vi.fn(),
  registerForDrive: vi.fn(),
  myLatestRegistration: vi.fn().mockResolvedValue(null),
}));
vi.mock("~/features/account/api", async (importOriginal) => ({
  ...(await importOriginal<typeof AccountApi>()),
  listMyRegistrations: vi.fn(),
}));

const signInWithGoogle = vi.fn();
const asha = {
  id: "user-1",
  email: "asha@example.com",
  user_metadata: { full_name: "Asha Rani" },
} as unknown as User;

function setAuth(state: Partial<ReturnType<typeof useAuth>>) {
  vi.mocked(useAuth).mockReturnValue({
    status: "signed-out",
    user: null,
    role: null,
    signInWithGoogle,
    signOut: vi.fn(),
    ...state,
  });
}

const step = (n: number) =>
  screen.getByRole("heading", { name: new RegExp(`^Step ${n}:`) }).closest("li") as HTMLElement;

function renderPage() {
  return render(
    <MemoryRouter>
      <Volunteer />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  setAuth({});
  vi.mocked(getSupabase).mockReturnValue({} as Supabase);
  vi.mocked(listUpcomingDrives).mockResolvedValue([makeDrive()]);
  vi.mocked(listPastDrives).mockResolvedValue([]);
  vi.mocked(spotsTaken).mockResolvedValue({});
  vi.mocked(listMyRegistrations).mockResolvedValue([]);
});

describe("/volunteer", () => {
  it("walks through sign up, drives and the WhatsApp Community", async () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Give a few hours. Change your city.",
    );
    expect(step(1)).toHaveTextContent("Sign up with Google (optional)");
    expect(await within(step(2)).findByText(makeDrive().title)).toBeInTheDocument();
    expect(
      within(step(3)).getByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toBeInTheDocument();
  });

  it("signs up with Google and comes back to this page", async () => {
    renderPage();
    await userEvent.click(within(step(1)).getByRole("button", { name: /continue with google/i }));
    expect(signInWithGoogle).toHaveBeenCalledWith("/volunteer");
  });

  it("explains when Google sign-in can't start", async () => {
    signInWithGoogle.mockRejectedValueOnce(new Error("popup blocked"));
    renderPage();
    await userEvent.click(within(step(1)).getByRole("button", { name: /continue with google/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("couldn't start Google sign-in");
  });

  it("marks sign up done and counts the drives you're booked for", async () => {
    setAuth({ status: "signed-in", user: asha });
    vi.mocked(listMyRegistrations).mockResolvedValue([
      { id: "r1", party_size: 1, created_at: "2099-12-01T00:00:00Z", drive: makeDrive() },
    ]);
    renderPage();
    expect(screen.getByRole("heading", { name: /Step 1:.*\(done\)/ })).toBeInTheDocument();
    expect(step(1)).toHaveTextContent("You're signed in as Asha Rani");
    expect(await within(step(2)).findByText(/booked for 1 upcoming drive/)).toBeInTheDocument();
    expect(listMyRegistrations).toHaveBeenCalledWith("user-1");
  });

  it("points to the WhatsApp Community when sign-up isn't available", async () => {
    setAuth({ status: "unavailable" });
    renderPage();
    expect(step(1)).toHaveTextContent("Join the WhatsApp Community below");
    expect(listMyRegistrations).not.toHaveBeenCalled();
  });

  it("announces while sign-in is being checked", () => {
    setAuth({ status: "loading" });
    renderPage();
    expect(within(step(1)).getByRole("status")).toHaveTextContent("Checking your sign-in");
  });

  it("doesn't count past drives as booked", async () => {
    setAuth({ status: "signed-in", user: asha });
    vi.mocked(listMyRegistrations).mockResolvedValue([
      {
        id: "r1",
        party_size: 1,
        created_at: "2020-01-01T00:00:00Z",
        drive: makeDrive({ starts_at: "2020-01-05T01:30:00Z", ends_at: "2020-01-05T03:30:00Z" }),
      },
    ]);
    renderPage();
    await within(step(2)).findByText(makeDrive().title);
    expect(listMyRegistrations).toHaveBeenCalled();
    expect(step(2)).not.toHaveTextContent(/booked for/);
  });

  it("marks step 2 done after a guest registers", async () => {
    vi.mocked(registerForDrive).mockResolvedValue("reg-1");
    const user = userEvent.setup();
    renderPage();
    await user.click(await within(step(2)).findByRole("button", { name: "Register" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText(/your name/i), "Asha");
    await user.type(within(dialog).getByLabelText(/mobile number/i), "9876543210");
    await user.click(within(dialog).getByRole("button", { name: "Register" }));
    await within(dialog).findByRole("heading", { name: "You're registered!" });
    await user.keyboard("{Escape}");
    expect(screen.getByRole("heading", { name: /Step 2:.*\(done\)/ })).toBeInTheDocument();
    expect(step(2)).toHaveTextContent("You're registered. See you at the drive!");
  });

  it("shows the WhatsApp Community link once when there are no drives", async () => {
    vi.mocked(listUpcomingDrives).mockResolvedValue([]);
    renderPage();
    await within(step(2)).findByText("No drives scheduled yet");
    expect(
      screen.getAllByRole("link", { name: /join the sahas whatsapp community/i }),
    ).toHaveLength(1);
  });
});
