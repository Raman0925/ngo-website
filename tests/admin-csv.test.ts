import { afterEach, describe, expect, it, vi } from "vitest";
import {
  csvCell,
  downloadCsv,
  registrationsCsv,
  registrationsFileName,
  toCsv,
} from "~/features/admin/csv";
import { makeDrive, makeRegistration } from "./support/admin-fixtures";

describe("csvCell", () => {
  it("leaves plain text and numbers alone", () => {
    expect(csvCell("Asha Verma")).toBe("Asha Verma");
    expect(csvCell(3)).toBe("3");
    expect(csvCell("9876543210")).toBe("9876543210");
  });

  it("writes null and undefined as an empty cell", () => {
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
  });

  it("quotes a value containing a comma", () => {
    expect(csvCell("Sector 7, Kurukshetra")).toBe('"Sector 7, Kurukshetra"');
  });

  it("doubles quotes inside a quoted value", () => {
    expect(csvCell('Ravi "Bunty" Kumar')).toBe('"Ravi ""Bunty"" Kumar"');
  });

  it("quotes values with line breaks", () => {
    expect(csvCell("line one\nline two")).toBe('"line one\nline two"');
    expect(csvCell("line one\r\nline two")).toBe('"line one\r\nline two"');
  });

  it("keeps Hindi text as it is", () => {
    expect(csvCell("आशा वर्मा")).toBe("आशा वर्मा");
  });

  it.each(['=HYPERLINK("http://x")', "+91", "-5", "@SUM(A1)"])(
    "stops spreadsheet formulas: %s",
    (value) => {
      expect(csvCell(value).replace(/^"/, "")).toMatch(/^'/);
    },
  );

  it("still escapes a defused formula that contains a comma", () => {
    expect(csvCell("=SUM(A1,B1)")).toBe(`"'=SUM(A1,B1)"`);
  });

  it("does not touch negative numbers passed as numbers", () => {
    expect(csvCell(-5)).toBe("-5");
  });
});

describe("toCsv", () => {
  it("joins cells with commas and rows with CRLF, ending with a line break", () => {
    expect(
      toCsv([
        ["a", "b"],
        ["c, d", 1],
      ]),
    ).toBe('a,b\r\n"c, d",1\r\n');
  });
});

describe("registrationsCsv", () => {
  it("has a header row even when nobody registered", () => {
    expect(registrationsCsv([])).toBe("Name,Phone,Area,People,Registered at (IST),Attended\r\n");
  });

  it("writes one row per registration, with India time and attendance", () => {
    const csv = registrationsCsv([
      makeRegistration({ attended: true }),
      makeRegistration({
        id: "reg-2",
        name: "Ravi, Jr.",
        phone: "9123456789",
        area: null,
        party_size: 3,
        attended: false,
        created_at: "2026-12-05T18:45:00Z",
      }),
      makeRegistration({ id: "reg-3", name: "Meena", attended: null }),
    ]);
    expect(csv.split("\r\n")).toEqual([
      "Name,Phone,Area,People,Registered at (IST),Attended",
      "Asha Verma,9876543210,Sector 7,1,2026-12-05 15:45,Yes",
      '"Ravi, Jr.",9123456789,,3,2026-12-06 00:15,No',
      "Meena,9876543210,Sector 7,1,2026-12-05 15:45,",
      "",
    ]);
  });
});

describe("registrationsFileName", () => {
  it("uses the India date and a slug of the title", () => {
    expect(registrationsFileName(makeDrive())).toBe(
      "2026-12-14-tree-plantation-at-sector-10-park-registrations.csv",
    );
  });

  it("uses the India date for an early-morning drive", () => {
    expect(registrationsFileName({ title: "Dawn walk", starts_at: "2026-12-13T19:00:00Z" })).toBe(
      "2026-12-14-dawn-walk-registrations.csv",
    );
  });

  it("copes with a title that has no Latin letters", () => {
    expect(registrationsFileName({ title: "पौधारोपण", starts_at: "2026-12-14T01:30:00Z" })).toBe(
      "2026-12-14-registrations.csv",
    );
  });

  it("keeps long titles short", () => {
    const name = registrationsFileName({
      title: "a ".repeat(100),
      starts_at: "2026-12-14T01:30:00Z",
    });
    expect(name.length).toBeLessThan(100);
    expect(name).not.toMatch(/--/);
  });
});

describe("downloadCsv", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("downloads a UTF-8 file with the given name", () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:csv");
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadCsv("drive.csv", "Name\r\n");

    expect(click).toHaveBeenCalledOnce();
    const link = click.mock.contexts[0] as HTMLAnchorElement;
    expect(link.download).toBe("drive.csv");
    expect(link.href).toBe("blob:csv");
    expect(link.isConnected).toBe(false); // cleaned up afterwards
    const blob = createObjectURL.mock.calls[0]?.[0];
    expect(blob?.type).toBe("text/csv;charset=utf-8");
  });
});
