import { describe, expect, it } from "vitest";
import {
  formatCompact,
  formatCrore,
  formatDate,
  formatINR,
  formatMonthYear,
  formatNumber,
  formatPartialDate,
  formatRange,
  percent,
  readingTime,
} from "~/lib/format";

describe("format", () => {
  it("formats rupees with Indian grouping", () => {
    expect(formatINR(150000)).toBe("₹1,50,000");
    expect(formatINR(500)).toBe("₹500");
  });

  it("formats numbers with Indian grouping", () => {
    expect(formatNumber(1234567)).toBe("12,34,567");
  });

  it("formats dates in IST", () => {
    expect(formatDate("2026-12-13T06:30:00+05:30")).toBe("13 December 2026");
  });

  it("formats crore, month-year and month-only dates", () => {
    expect(formatCrore(12_500_000)).toBe("₹1.25 crore");
    expect(formatCrore(10_000_000)).toBe("₹1 crore");
    expect(formatCrore(12_000_000)).toBe("₹1.2 crore");
    expect(formatCompact(2_700)).toBe("2.7K");
    expect(formatCompact(3_000)).toBe("3K");
    expect(formatCompact(150)).toBe("150");
    expect(formatRange({ min: 700, max: 1_000 })).toBe("700–1,000");
    expect(formatRange({ min: 500, max: 500 })).toBe("500");
    expect(formatMonthYear("2027-07-31")).toBe("July 2027");
    expect(formatPartialDate("2026-11")).toBe("November 2026");
    expect(formatPartialDate("2026-11-29")).toBe("29 November 2026");
  });

  it("estimates reading time with a 1-minute minimum", () => {
    expect(readingTime("hello world")).toBe(1);
    expect(readingTime(Array(1000).fill("word").join(" "))).toBe(5);
  });

  it("clamps percent between 0 and 100", () => {
    expect(percent(50, 200)).toBe(25);
    expect(percent(300, 200)).toBe(100);
    expect(percent(10, 0)).toBe(0);
  });
});
