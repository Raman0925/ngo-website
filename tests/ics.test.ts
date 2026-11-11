import { describe, expect, it } from "vitest";
import { buildIcs } from "~/lib/ics";

describe("buildIcs", () => {
  const ics = buildIcs(
    {
      uid: "run@sahaswelfare.org",
      title: "Run, for Shiksha",
      description: "5K; 10K",
      location: "Town Park, Hisar",
      start: "2026-12-13T06:30:00+05:30",
      end: "2026-12-13T10:00:00+05:30",
      url: "https://www.sahaswelfare.org/events/run",
    },
    new Date("2026-11-01T00:00:00Z"),
  );

  it("produces a VCALENDAR with CRLF line endings", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });

  it("converts times to UTC", () => {
    expect(ics).toContain("DTSTART:20261213T010000Z");
    expect(ics).toContain("DTEND:20261213T043000Z");
    expect(ics).toContain("DTSTAMP:20261101T000000Z");
  });

  it("escapes commas and semicolons", () => {
    expect(ics).toContain("SUMMARY:Run\\, for Shiksha");
    expect(ics).toContain("DESCRIPTION:5K\\; 10K");
  });
});
