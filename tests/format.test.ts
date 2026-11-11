import { describe, expect, it } from "vitest";
import { formatDate, formatINR, formatNumber, percent, readingTime } from "~/lib/format";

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
