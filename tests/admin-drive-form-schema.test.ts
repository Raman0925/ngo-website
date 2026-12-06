import { describe, expect, it } from "vitest";
import {
  driveFormSchema,
  driveToForm,
  duplicateDriveForm,
  emptyDriveForm,
  formToDrive,
  type DriveFormInput,
} from "~/features/admin/drive-form-schema";
import { makeDrive } from "./support/admin-fixtures";

/** A filled-in, valid form. */
const valid = (overrides: Partial<DriveFormInput> = {}): DriveFormInput => ({
  ...emptyDriveForm(),
  title: "Tree plantation",
  date: "2026-12-14",
  startTime: "07:00",
  endTime: "09:00",
  place: "Sector 10 park",
  ...overrides,
});

/** The first error message for a field, or undefined when the field is fine. */
function errorFor(values: DriveFormInput, field: keyof DriveFormInput) {
  const result = driveFormSchema.safeParse(values);
  return result.success ? undefined : result.error.flatten().fieldErrors[field]?.[0];
}

describe("driveFormSchema", () => {
  it("accepts a minimal drive and turns empty optional fields into null", () => {
    const data = driveFormSchema.parse(valid());
    expect(data).toMatchObject({
      title: "Tree plantation",
      address: null,
      mapsUrl: null,
      meetingPoint: null,
      whatToBring: null,
      description: null,
      capacity: null,
      attendedCount: null,
      saplingsPlanted: null,
      resultSummary: null,
    });
  });

  it("trims text", () => {
    const data = driveFormSchema.parse(
      valid({ title: "  Clean-up  ", place: " Park ", address: "  " }),
    );
    expect(data.title).toBe("Clean-up");
    expect(data.place).toBe("Park");
    expect(data.address).toBeNull();
  });

  it("a blank form shows the required-field errors", () => {
    const result = driveFormSchema.safeParse(emptyDriveForm());
    expect(result.success).toBe(false);
    const errors = result.success ? {} : result.error.flatten().fieldErrors;
    expect(Object.keys(errors).sort()).toEqual(["date", "place", "title"]);
  });

  describe("title", () => {
    it("needs 3 to 120 characters", () => {
      expect(errorFor(valid({ title: "ab" }), "title")).toBe("At least 3 characters");
      expect(errorFor(valid({ title: "abc" }), "title")).toBeUndefined();
      expect(errorFor(valid({ title: "a".repeat(120) }), "title")).toBeUndefined();
      expect(errorFor(valid({ title: "a".repeat(121) }), "title")).toBe("Up to 120 characters");
    });

    it("doesn't count surrounding spaces", () => {
      expect(errorFor(valid({ title: "  ab  " }), "title")).toBe("At least 3 characters");
    });
  });

  describe("place", () => {
    it("needs 2 to 120 characters", () => {
      expect(errorFor(valid({ place: "a" }), "place")).toBe("Where is the drive?");
      expect(errorFor(valid({ place: "ab" }), "place")).toBeUndefined();
      expect(errorFor(valid({ place: "a".repeat(121) }), "place")).toBe("Up to 120 characters");
    });
  });

  it.each([
    ["address", 300],
    ["meetingPoint", 200],
    ["whatToBring", 300],
    ["description", 2000],
    ["resultSummary", 2000],
  ] as const)("%s allows up to %i characters", (field, max) => {
    expect(errorFor(valid({ [field]: "a".repeat(max) }), field)).toBeUndefined();
    expect(errorFor(valid({ [field]: "a".repeat(max + 1) }), field)).toBe(
      `Keep it under ${max} characters`,
    );
  });

  it("rejects an unknown activity or status", () => {
    expect(errorFor(valid({ activity: "party" as never }), "activity")).toBe("Pick an activity");
    expect(errorFor(valid({ status: "archived" as never }), "status")).toBe("Pick a status");
  });

  describe("date and times", () => {
    it("needs a real date", () => {
      expect(errorFor(valid({ date: "" }), "date")).toBe("Pick a date");
      expect(errorFor(valid({ date: "2026-02-30" }), "date")).toBe("Pick a date");
    });

    it("needs both times", () => {
      expect(errorFor(valid({ startTime: "" }), "startTime")).toBe("Pick a start time");
      expect(errorFor(valid({ endTime: "" }), "endTime")).toBe("Pick an end time");
    });

    it("the end must be after the start", () => {
      const message = "End time must be after the start time";
      expect(errorFor(valid({ startTime: "09:00", endTime: "07:00" }), "endTime")).toBe(message);
      expect(errorFor(valid({ startTime: "09:00", endTime: "09:00" }), "endTime")).toBe(message);
      expect(errorFor(valid({ startTime: "09:00", endTime: "09:01" }), "endTime")).toBeUndefined();
    });

    it("allows a drive right up to midnight", () => {
      expect(errorFor(valid({ startTime: "00:00", endTime: "23:59" }), "endTime")).toBeUndefined();
    });
  });

  describe("Google Maps link", () => {
    it.each(["https://maps.app.goo.gl/abc123", "https://www.google.com/maps/place/x?q=1"])(
      "accepts %s",
      (url) => {
        expect(errorFor(valid({ mapsUrl: url }), "mapsUrl")).toBeUndefined();
      },
    );

    it.each([
      "http://maps.app.goo.gl/abc",
      "maps.app.goo.gl/abc",
      "javascript:alert(1)",
      "https://",
    ])("rejects %s", (url) => {
      expect(errorFor(valid({ mapsUrl: url }), "mapsUrl")).toBe(
        "Paste a link that starts with https://",
      );
    });
  });

  describe("capacity", () => {
    it("is optional", () => {
      expect(driveFormSchema.parse(valid({ capacity: "" })).capacity).toBeNull();
    });

    it("becomes a number", () => {
      expect(driveFormSchema.parse(valid({ capacity: " 40 " })).capacity).toBe(40);
    });

    it.each(["1", "1000"])("accepts %s", (capacity) => {
      expect(errorFor(valid({ capacity }), "capacity")).toBeUndefined();
    });

    it.each(["0", "1001"])("rejects %s", (capacity) => {
      expect(errorFor(valid({ capacity }), "capacity")).toBe(
        "Between 1 and 1000 (or leave empty for no limit)",
      );
    });

    it.each(["2.5", "-3", "ten", "1e3"])("rejects %s as not a whole number", (capacity) => {
      expect(errorFor(valid({ capacity }), "capacity")).toBe("Enter a whole number");
    });
  });

  describe("results", () => {
    it("accepts zero and positive whole numbers", () => {
      const data = driveFormSchema.parse(valid({ attendedCount: "0", saplingsPlanted: "250" }));
      expect(data.attendedCount).toBe(0);
      expect(data.saplingsPlanted).toBe(250);
    });

    it("rejects negative numbers and decimals", () => {
      expect(errorFor(valid({ attendedCount: "-1" }), "attendedCount")).toBe(
        "Enter a whole number",
      );
      expect(errorFor(valid({ saplingsPlanted: "1.5" }), "saplingsPlanted")).toBe(
        "Enter a whole number",
      );
    });

    it("catches obvious typos (more than a million)", () => {
      expect(errorFor(valid({ saplingsPlanted: "10000000" }), "saplingsPlanted")).toBe(
        "Enter a number from 0 to 1,000,000",
      );
    });
  });
});

describe("formToDrive", () => {
  it("builds a database row with India times stored as UTC", () => {
    const data = driveFormSchema.parse(
      valid({ capacity: "40", mapsUrl: "https://maps.app.goo.gl/x", status: "published" }),
    );
    expect(formToDrive(data)).toEqual({
      title: "Tree plantation",
      activity: "plantation",
      starts_at: "2026-12-14T01:30:00.000Z",
      ends_at: "2026-12-14T03:30:00.000Z",
      place: "Sector 10 park",
      address: null,
      maps_url: "https://maps.app.goo.gl/x",
      meeting_point: null,
      what_to_bring: null,
      description: null,
      capacity: 40,
      status: "published",
      attended_count: null,
      saplings_planted: null,
      result_summary: null,
    });
  });

  it("an early-morning drive starts on the previous day in UTC", () => {
    const data = driveFormSchema.parse(valid({ startTime: "00:00", endTime: "05:00" }));
    expect(formToDrive(data).starts_at).toBe("2026-12-13T18:30:00.000Z");
  });
});

describe("driveToForm", () => {
  it("fills the form from a drive, with India date and times", () => {
    expect(driveToForm(makeDrive())).toEqual({
      title: "Tree plantation at Sector 10 park",
      activity: "plantation",
      date: "2026-12-14",
      startTime: "07:00",
      endTime: "09:00",
      place: "Sector 10 park",
      address: "Sector 10, Kurukshetra",
      mapsUrl: "https://maps.app.goo.gl/abc123",
      meetingPoint: "Main gate",
      whatToBring: "Water bottle, cap",
      description: "Plant 200 neem saplings with us.",
      capacity: "50",
      status: "published",
      attendedCount: "",
      saplingsPlanted: "",
      resultSummary: "",
    });
  });

  it("shows nulls as empty boxes and zero as 0", () => {
    const form = driveToForm(makeDrive({ address: null, capacity: null, attended_count: 0 }));
    expect(form.address).toBe("");
    expect(form.capacity).toBe("");
    expect(form.attendedCount).toBe("0");
  });

  it("survives a round trip through the schema unchanged", () => {
    const drive = makeDrive({ attended_count: 31, saplings_planted: 200, result_summary: "Done" });
    const row = formToDrive(driveFormSchema.parse(driveToForm(drive)));
    expect(new Date(row.starts_at).getTime()).toBe(new Date(drive.starts_at).getTime());
    expect(new Date(row.ends_at).getTime()).toBe(new Date(drive.ends_at).getTime());
    expect(row).toMatchObject({
      attended_count: 31,
      saplings_planted: 200,
      result_summary: "Done",
    });
  });
});

describe("duplicateDriveForm", () => {
  const drive = makeDrive({
    status: "completed",
    attended_count: 31,
    saplings_planted: 200,
    result_summary: "Great turnout",
  });

  it("copies the details to the same time one week later", () => {
    const copy = duplicateDriveForm(drive);
    expect(copy).toMatchObject({
      title: drive.title,
      place: drive.place,
      capacity: "50",
      date: "2026-12-21",
      startTime: "07:00",
      endTime: "09:00",
    });
  });

  it("starts as a draft with no results", () => {
    expect(duplicateDriveForm(drive)).toMatchObject({
      status: "draft",
      attendedCount: "",
      saplingsPlanted: "",
      resultSummary: "",
    });
  });

  it("moves across a month and year end", () => {
    const lateDrive = makeDrive({
      starts_at: "2026-12-28T18:30:00Z", // 29 Dec, midnight India time
      ends_at: "2026-12-28T20:30:00Z",
    });
    expect(duplicateDriveForm(lateDrive)).toMatchObject({ date: "2027-01-05", startTime: "00:00" });
  });
});
