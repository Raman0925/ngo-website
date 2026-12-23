import { describe, expect, it } from "vitest";
import {
  ACTIVITY_LABELS,
  formatDriveWhen,
  normalizePhone,
  registrationErrorMessage,
  registrationSchema,
  STATUS_LABELS,
} from "~/features/drives/shared";

describe("normalizePhone", () => {
  it.each([
    ["9876543210", "9876543210"],
    ["98765 43210", "9876543210"],
    ["+91 98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["09876543210", "9876543210"],
  ])("accepts %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(["", "12345", "5876543210", "98765432101", "abcdefghij", "+44 7911 123456"])(
    "rejects %s",
    (input) => {
      expect(normalizePhone(input)).toBeNull();
    },
  );
});

describe("formatDriveWhen", () => {
  it("shows the day and time range in India time", () => {
    expect(formatDriveWhen("2026-12-13T01:30:00Z", "2026-12-13T03:30:00Z")).toBe(
      "Sun, 13 Dec · 7:00 am – 9:00 am",
    );
  });
});

describe("registrationSchema", () => {
  const valid = { name: "Asha", phone: "98765 43210", area: "Sector 4", partySize: "2" };

  it("accepts a normal sign-up and coerces the party size", () => {
    const parsed = registrationSchema.parse(valid);
    expect(parsed.partySize).toBe(2);
    expect(parsed.name).toBe("Asha");
  });

  it.each([
    [{ name: "A" }, "name"],
    [{ phone: "12345" }, "phone"],
    [{ partySize: "0" }, "partySize"],
    [{ partySize: "11" }, "partySize"],
    [{ area: "x".repeat(81) }, "area"],
  ])("rejects %o", (override, field) => {
    const result = registrationSchema.safeParse({ ...valid, ...override });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });
});

describe("registrationErrorMessage", () => {
  it("maps database error codes to friendly text", () => {
    expect(registrationErrorMessage({ message: "drive_full" })).toMatch(/full/);
    expect(registrationErrorMessage({ message: "try_later" })).toMatch(
      /try again in a few minutes/,
    );
  });

  it("falls back to a generic message", () => {
    expect(registrationErrorMessage({ message: "network down" })).toMatch(/went wrong/);
    expect(registrationErrorMessage(null)).toMatch(/went wrong/);
  });
});

describe("labels", () => {
  it("has a label for every activity and status", () => {
    expect(Object.keys(ACTIVITY_LABELS)).toHaveLength(6);
    expect(Object.keys(STATUS_LABELS)).toHaveLength(4);
  });
});
