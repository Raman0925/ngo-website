import { afterEach, describe, expect, it } from "vitest";
import {
  addDays,
  formatIndiaDate,
  formatIndiaDateTime,
  formatIndiaForCsv,
  indiaToIso,
  isoToIndia,
  isValidDate,
  isValidTime,
} from "~/features/admin/time";

describe("isValidDate", () => {
  it.each(["2026-12-14", "2028-02-29", "2026-01-01", "2026-12-31"])("accepts %s", (date) => {
    expect(isValidDate(date)).toBe(true);
  });

  it.each([
    ["empty", ""],
    ["not a leap year", "2026-02-29"],
    ["30 February", "2028-02-30"],
    ["month 13", "2026-13-01"],
    ["day 0", "2026-12-00"],
    ["31 April", "2026-04-31"],
    ["missing padding", "2026-1-5"],
    ["Indian order", "14-12-2026"],
    ["with a time", "2026-12-14T07:00"],
  ])("rejects %s (%s)", (_label, date) => {
    expect(isValidDate(date)).toBe(false);
  });
});

describe("isValidTime", () => {
  it.each(["00:00", "07:00", "12:30", "23:59"])("accepts %s", (time) => {
    expect(isValidTime(time)).toBe(true);
  });

  it.each(["", "7:00", "24:00", "23:60", "07:00:00", "7am", "07-00"])("rejects %s", (time) => {
    expect(isValidTime(time)).toBe(false);
  });
});

describe("indiaToIso", () => {
  it("converts a morning time in India to UTC (5½ hours earlier)", () => {
    expect(indiaToIso("2026-12-14", "07:00")).toBe("2026-12-14T01:30:00.000Z");
  });

  it("converts an evening time", () => {
    expect(indiaToIso("2026-12-14", "18:45")).toBe("2026-12-14T13:15:00.000Z");
  });

  it("midnight in India is 18:30 UTC on the previous day", () => {
    expect(indiaToIso("2026-12-14", "00:00")).toBe("2026-12-13T18:30:00.000Z");
  });

  it("midnight on New Year's Day in India is still the old year in UTC", () => {
    expect(indiaToIso("2027-01-01", "00:00")).toBe("2026-12-31T18:30:00.000Z");
  });

  it("midnight on 1 March after a leap day goes back to 29 February", () => {
    expect(indiaToIso("2028-03-01", "00:00")).toBe("2028-02-29T18:30:00.000Z");
  });

  it("05:29 is the previous day in UTC, 05:30 is the same day", () => {
    expect(indiaToIso("2026-12-14", "05:29")).toBe("2026-12-13T23:59:00.000Z");
    expect(indiaToIso("2026-12-14", "05:30")).toBe("2026-12-14T00:00:00.000Z");
  });

  it("one minute before midnight", () => {
    expect(indiaToIso("2026-12-14", "23:59")).toBe("2026-12-14T18:29:00.000Z");
  });

  it.each([
    ["2026-02-29", "07:00"],
    ["2026-12-14", "24:00"],
    ["", "07:00"],
    ["2026-12-14", ""],
  ])("throws for an invalid date or time: %s %s", (date, time) => {
    expect(() => indiaToIso(date, time)).toThrow(RangeError);
  });
});

describe("isoToIndia", () => {
  it("reads a UTC timestamp as India date and time", () => {
    expect(isoToIndia("2026-12-14T01:30:00.000Z")).toEqual({ date: "2026-12-14", time: "07:00" });
  });

  it("18:30 UTC is midnight of the next day in India", () => {
    expect(isoToIndia("2026-12-13T18:30:00Z")).toEqual({ date: "2026-12-14", time: "00:00" });
  });

  it("18:29 UTC is still the same day in India (23:59)", () => {
    expect(isoToIndia("2026-12-14T18:29:59Z")).toEqual({ date: "2026-12-14", time: "23:59" });
  });

  it("crosses into the new year", () => {
    expect(isoToIndia("2026-12-31T18:30:00Z")).toEqual({ date: "2027-01-01", time: "00:00" });
  });

  it("accepts timestamps with an offset, as Postgres returns them", () => {
    expect(isoToIndia("2026-12-14T07:00:00+05:30")).toEqual({ date: "2026-12-14", time: "07:00" });
    expect(isoToIndia("2026-12-14T01:30:00+00:00")).toEqual({ date: "2026-12-14", time: "07:00" });
  });

  it("throws for a value that isn't a timestamp", () => {
    expect(() => isoToIndia("next Sunday")).toThrow(RangeError);
  });

  it("round-trips every 15 minutes of a day", () => {
    for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
      const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      expect(isoToIndia(indiaToIso("2026-12-14", time))).toEqual({ date: "2026-12-14", time });
    }
  });
});

describe("does not depend on the device's time zone", () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it.each(["America/Los_Angeles", "Asia/Kolkata", "Pacific/Kiritimati", "UTC"])(
    "gives the same answers in %s",
    (tz) => {
      process.env.TZ = tz;
      expect(indiaToIso("2026-12-14", "00:00")).toBe("2026-12-13T18:30:00.000Z");
      expect(isoToIndia("2026-12-13T18:30:00Z")).toEqual({ date: "2026-12-14", time: "00:00" });
      expect(addDays("2026-03-07", 7)).toBe("2026-03-14");
    },
  );
});

describe("addDays", () => {
  it.each([
    ["2026-12-14", 7, "2026-12-21"],
    ["2026-12-28", 7, "2027-01-04"],
    ["2028-02-26", 7, "2028-03-04"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-02-28", 1, "2026-03-01"],
    ["2026-12-14", -7, "2026-12-07"],
    ["2026-12-14", 0, "2026-12-14"],
  ])("%s + %i days = %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });

  it("throws for an invalid date", () => {
    expect(() => addDays("2026-02-30", 7)).toThrow(RangeError);
  });
});

describe("formatting", () => {
  it("formatIndiaDateTime shows a short India date and time", () => {
    expect(formatIndiaDateTime("2026-12-05T10:15:00Z")).toBe("5 Dec, 3:45 pm");
  });

  it("formatIndiaForCsv gives a sortable India date and time", () => {
    expect(formatIndiaForCsv("2026-12-05T10:15:00Z")).toBe("2026-12-05 15:45");
    expect(formatIndiaForCsv("2026-12-05T18:45:00Z")).toBe("2026-12-06 00:15");
  });
});

describe("formatIndiaDate", () => {
  it("shows the India date", () => {
    expect(formatIndiaDate("2026-12-31T18:29:59.999Z")).toBe("31 Dec 2026");
    // 8 pm UTC on the 31st is already 1 January in India.
    expect(formatIndiaDate("2026-12-31T20:00:00Z")).toBe("1 Jan 2027");
  });
});
