import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listRegistrations, setAttended } from "~/features/admin/api";
import type * as CsvModule from "~/features/admin/csv";
import { downloadCsv } from "~/features/admin/csv";
import { RegistrationsPanel } from "~/features/admin/registrations-panel";
import { makeDrive, makeRegistration } from "./support/admin-fixtures";

vi.mock("~/features/admin/api", () => ({ listRegistrations: vi.fn(), setAttended: vi.fn() }));
vi.mock("~/features/admin/csv", async (importOriginal) => ({
  ...(await importOriginal<typeof CsvModule>()),
  downloadCsv: vi.fn(),
}));

const asha = makeRegistration({ id: "r1", name: "Asha Verma", party_size: 1, attended: null });
const ravi = makeRegistration({
  id: "r2",
  name: "Ravi Kumar",
  phone: "9123456789",
  area: null,
  party_size: 3,
  attended: true,
});

function renderPanel() {
  const onBack = vi.fn();
  render(<RegistrationsPanel drive={makeDrive()} onBack={onBack} />);
  return { onBack, user: userEvent.setup() };
}

/** The value shown under a total's label, e.g. total("People") → "4". */
const total = (label: string) => screen.getByText(label, { selector: "dt" }).nextElementSibling;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listRegistrations).mockResolvedValue([asha, ravi]);
  vi.mocked(setAttended).mockResolvedValue();
});

describe("RegistrationsPanel", () => {
  it("loads the drive's registrations", async () => {
    renderPanel();
    expect(screen.getByText("Loading registrations…")).toBeInTheDocument();
    expect(await screen.findByText("Asha Verma", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("Ravi Kumar", { selector: "p" })).toBeInTheDocument();
    expect(listRegistrations).toHaveBeenCalledWith("drive-1");
    expect(
      screen.getByRole("heading", { name: "Registrations: Tree plantation at Sector 10 park" }),
    ).toBeInTheDocument();
  });

  it("shows party size, area and the registration time", async () => {
    renderPanel();
    expect(await screen.findByText("1 person · Sector 7")).toBeInTheDocument();
    expect(screen.getByText("3 people")).toBeInTheDocument();
    expect(screen.getAllByText("Registered 5 Dec, 3:45 pm")).toHaveLength(2);
  });

  it("links each phone number for calling and WhatsApp", async () => {
    renderPanel();
    const card = (await screen.findByText("Ravi Kumar", { selector: "p" })).closest(
      "li",
    ) as HTMLElement;
    const call = within(card).getByRole("link", { name: "91234 56789" });
    expect(call).toHaveAttribute("href", "tel:+919123456789");
    const whatsapp = within(card).getByRole("link", { name: /WhatsApp/ });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/919123456789");
    expect(whatsapp).toHaveAttribute("target", "_blank");
    // Styled as buttons so they are easy to tap on a phone; WhatsApp green with good contrast.
    expect(call).toHaveClass("h-9");
    expect(whatsapp).toHaveClass("text-[#0e6e3a]");
  });

  it("shows totals for registrations, people and attended people", async () => {
    renderPanel();
    await screen.findByText("Asha Verma", { selector: "p" });
    expect(total("Registrations")).toHaveTextContent("2");
    expect(total("People")).toHaveTextContent("4");
    expect(total("Attended")).toHaveTextContent("3");
  });

  it("ticking Attended saves only that registration and updates the totals", async () => {
    const { user } = renderPanel();
    const checkbox = await screen.findByRole("checkbox", { name: /Attended.*Asha Verma/ });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
    expect(setAttended).toHaveBeenCalledWith("r1", true);
    expect(total("Attended")).toHaveTextContent("4");
    expect(await screen.findByText("Asha Verma marked as attended.")).toBeInTheDocument();
  });

  it("unticking saves attended = false", async () => {
    const { user } = renderPanel();
    await user.click(await screen.findByRole("checkbox", { name: /Attended.*Ravi Kumar/ }));
    expect(setAttended).toHaveBeenCalledWith("r2", false);
    expect(await screen.findByText("Ravi Kumar marked as not attended.")).toBeInTheDocument();
  });

  it("puts the tick back and explains when saving fails", async () => {
    vi.mocked(setAttended).mockRejectedValue(new Error("Could not update attendance: offline"));
    const { user } = renderPanel();
    const checkbox = await screen.findByRole("checkbox", { name: /Attended.*Asha Verma/ });

    await user.click(checkbox);

    expect(await screen.findByText("Could not update attendance: offline")).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
    expect(total("Attended")).toHaveTextContent("3");
  });

  it("downloads the list as CSV", async () => {
    const { user } = renderPanel();
    await screen.findByText("Asha Verma", { selector: "p" });
    await user.click(screen.getByRole("button", { name: "Download CSV" }));
    expect(downloadCsv).toHaveBeenCalledOnce();
    const [fileName, csv] = vi.mocked(downloadCsv).mock.calls[0] ?? [];
    expect(fileName).toBe("2026-12-14-tree-plantation-at-sector-10-park-registrations.csv");
    expect(csv).toContain("Asha Verma,9876543210,Sector 7,1,2026-12-05 15:45,");
    expect(csv).toContain("Ravi Kumar,9123456789,,3,2026-12-05 15:45,Yes");
  });

  it("says so when nobody has registered, and disables the download", async () => {
    vi.mocked(listRegistrations).mockResolvedValue([]);
    renderPanel();
    expect(await screen.findByText("No one has registered yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download CSV" })).toBeDisabled();
  });

  it("shows a loading error", async () => {
    vi.mocked(listRegistrations).mockRejectedValue(new Error("Could not load registrations: boom"));
    renderPanel();
    expect(await screen.findByText("Could not load registrations: boom")).toBeInTheDocument();
    expect(screen.queryByText("Loading registrations…")).not.toBeInTheDocument();
  });

  it("disables a checkbox while its attendance is saving, so double taps can't race", async () => {
    let finish = () => {};
    vi.mocked(setAttended).mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    const { user } = renderPanel();
    const asha = await screen.findByRole("checkbox", { name: /Attended.*Asha Verma/ });
    const ravi = screen.getByRole("checkbox", { name: /Attended.*Ravi Kumar/ });

    await user.click(asha);
    expect(asha).toBeDisabled();
    expect(ravi).toBeEnabled(); // other rows can still be ticked
    await user.click(asha); // ignored while saving
    expect(setAttended).toHaveBeenCalledOnce();

    await act(async () => finish());
    expect(asha).toBeEnabled();
    expect(asha).toBeChecked();
  });

  describe("search", () => {
    const search = () => screen.getByRole("searchbox", { name: "Search name or phone" });
    const names = () => screen.queryAllByText(/^(Asha Verma|Ravi Kumar)$/, { selector: "p" });

    it("filters by name, ignoring case", async () => {
      const { user } = renderPanel();
      await screen.findByText("Asha Verma", { selector: "p" });
      await user.type(search(), "RAVI");
      expect(names().map((p) => p.textContent)).toEqual(["Ravi Kumar"]);
    });

    it("filters by phone number, even typed with spaces", async () => {
      const { user } = renderPanel();
      await screen.findByText("Asha Verma", { selector: "p" });
      await user.type(search(), "98765 43");
      expect(names().map((p) => p.textContent)).toEqual(["Asha Verma"]);
    });

    it("says so when nobody matches, and keeps the totals for everyone", async () => {
      const { user } = renderPanel();
      await screen.findByText("Asha Verma", { selector: "p" });
      await user.type(search(), "Meena");
      expect(screen.getByText("No one matches “Meena”.")).toBeInTheDocument();
      expect(names()).toHaveLength(0);
      expect(total("Registrations")).toHaveTextContent("2");
    });

    it("shows everyone again when the search is cleared", async () => {
      const { user } = renderPanel();
      await screen.findByText("Asha Verma", { selector: "p" });
      await user.type(search(), "Ravi");
      await user.clear(search());
      expect(names()).toHaveLength(2);
    });
  });

  it("reports how many people attended, for prefilling the results", async () => {
    const onAttendedTotal = vi.fn();
    render(
      <RegistrationsPanel drive={makeDrive()} onBack={vi.fn()} onAttendedTotal={onAttendedTotal} />,
    );
    await screen.findByText("Asha Verma", { selector: "p" });
    // Reported from an effect after the rows render, so wait for it.
    await waitFor(() => expect(onAttendedTotal).toHaveBeenLastCalledWith(3));
  });

  it("goes back to the drive list", async () => {
    const { onBack, user } = renderPanel();
    await user.click(screen.getByRole("button", { name: "All drives" }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
