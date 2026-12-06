import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  announcementFormSchema,
  announcementToForm,
  emptyAnnouncementForm,
  endOfIndiaDay,
  formToAnnouncement,
  indiaToday,
  isAllowedLink,
  type AnnouncementFormInput,
} from "~/features/admin/announcements/announcement-form-schema";
import { announcementStatus, formatIndiaDate } from "~/features/admin/announcements/status";
import type { Announcement } from "~/lib/supabase/database.types";

const makeAnnouncement = (overrides: Partial<Announcement> = {}): Announcement => ({
  id: "a1",
  title: "Plantation drive this Sunday",
  message: "Join us at Tilyar Lake at 7 am.",
  link_url: "/events",
  link_label: "Register now",
  published: true,
  ends_at: null,
  created_by: null,
  created_at: "2026-12-05T10:00:00Z",
  updated_at: "2026-12-05T10:00:00Z",
  ...overrides,
});

const valid: AnnouncementFormInput = {
  title: "Plantation drive this Sunday",
  message: "Join us at Tilyar Lake at 7 am. Bring water.",
  linkUrl: "/events",
  linkLabel: "Register now",
  showUntil: "2026-12-31",
  published: true,
};

/** The first error message for one field, or undefined when that field is fine. */
function errorFor(field: keyof AnnouncementFormInput, overrides: Partial<AnnouncementFormInput>) {
  const result = announcementFormSchema.safeParse({ ...valid, ...overrides });
  return result.error?.issues.find((i) => i.path[0] === field)?.message;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  // 10 Dec 2026, 11:30 am in India.
  vi.setSystemTime(new Date("2026-12-10T06:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("isAllowedLink", () => {
  it.each(["/events", "/blog/our-first-drive", "/donate#upi", "https://example.org/form"])(
    "allows %s",
    (url) => expect(isAllowedLink(url)).toBe(true),
  );

  it.each([
    "/",
    "//evil.example",
    "/ spaces",
    "events",
    "http://example.org",
    "javascript:alert(1)",
    "mailto:a@b.co",
    "https://",
    "https//example.org",
  ])("refuses %s", (url) => expect(isAllowedLink(url)).toBe(false));
});

describe("India dates", () => {
  it("knows today's date in India, even late in the UTC evening", () => {
    expect(indiaToday()).toBe("2026-12-10");
    // 7 pm UTC on the 10th is already 12:30 am on the 11th in India.
    expect(indiaToday(new Date("2026-12-10T19:00:00Z"))).toBe("2026-12-11");
  });

  it("stores the last moment of the day in India", () => {
    expect(endOfIndiaDay("2026-12-31")).toBe("2026-12-31T18:29:59.999Z");
  });
});

describe("announcementFormSchema", () => {
  it("accepts a full announcement and trims the text", () => {
    const parsed = announcementFormSchema.parse({ ...valid, title: "  Plantation drive  " });
    expect(parsed.title).toBe("Plantation drive");
  });

  it("accepts one without a button or end date", () => {
    const result = announcementFormSchema.safeParse({
      ...valid,
      linkUrl: "",
      linkLabel: "",
      showUntil: "",
    });
    expect(result.success).toBe(true);
  });

  it.each([
    ["ab", "At least 3 characters"],
    ["   ab  ", "At least 3 characters"],
    ["x".repeat(121), "Up to 120 characters"],
  ])("checks the title %j", (title, message) => {
    expect(errorFor("title", { title })).toBe(message);
  });

  it("accepts a 120-character title", () => {
    expect(errorFor("title", { title: "x".repeat(120) })).toBeUndefined();
  });

  it.each([
    ["", "At least 3 characters"],
    ["x".repeat(601), "Up to 600 characters"],
  ])("checks the message %j", (message, expected) => {
    expect(errorFor("message", { message })).toBe(expected);
  });

  it("accepts a 600-character message", () => {
    expect(errorFor("message", { message: "x".repeat(600) })).toBeUndefined();
  });

  it("refuses links the website can't use", () => {
    expect(errorFor("linkUrl", { linkUrl: "http://example.org" })).toBe(
      "Use a page on this site like /events, or a full link starting with https://",
    );
    expect(errorFor("linkUrl", { linkUrl: "events" })).toMatch(/^Use a page on this site/);
  });

  it("refuses very long links", () => {
    expect(errorFor("linkUrl", { linkUrl: `https://example.org/${"a".repeat(490)}` })).toBe(
      "Up to 500 characters",
    );
  });

  it.each([
    ["A", "At least 2 characters"],
    ["x".repeat(41), "Up to 40 characters"],
  ])("checks the button text %j", (linkLabel, message) => {
    expect(errorFor("linkLabel", { linkLabel })).toBe(message);
  });

  it("needs button text when there is a link", () => {
    expect(errorFor("linkLabel", { linkLabel: "  " })).toBe("Add the text for the button");
  });

  it("needs a link when there is button text", () => {
    expect(errorFor("linkUrl", { linkUrl: "" })).toBe("Add where the button goes");
  });

  it("accepts today as the last day", () => {
    expect(errorFor("showUntil", { showUntil: "2026-12-10" })).toBeUndefined();
  });

  it("refuses an end date in the past, which would hide it straight away", () => {
    expect(errorFor("showUntil", { showUntil: "2026-12-09" })).toBe(
      "Pick today or a later date, or leave it empty",
    );
  });

  it("refuses a date that doesn't exist", () => {
    expect(errorFor("showUntil", { showUntil: "2027-02-30" })).toBe(
      "Pick a date, or leave it empty",
    );
  });
});

describe("form ↔ database row", () => {
  it("starts new announcements as empty drafts", () => {
    expect(emptyAnnouncementForm()).toEqual({
      title: "",
      message: "",
      linkUrl: "",
      linkLabel: "",
      showUntil: "",
      published: false,
    });
  });

  it("turns the form into a row, with the end of the India day", () => {
    expect(formToAnnouncement(announcementFormSchema.parse(valid))).toEqual({
      title: "Plantation drive this Sunday",
      message: "Join us at Tilyar Lake at 7 am. Bring water.",
      link_url: "/events",
      link_label: "Register now",
      ends_at: "2026-12-31T18:29:59.999Z",
      published: true,
    });
  });

  it("stores empty optional fields as null", () => {
    const data = announcementFormSchema.parse({
      ...valid,
      linkUrl: " ",
      linkLabel: "",
      showUntil: "",
      published: false,
    });
    expect(formToAnnouncement(data)).toMatchObject({
      link_url: null,
      link_label: null,
      ends_at: null,
      published: false,
    });
  });

  it("fills the form from a row, showing the end as its India date", () => {
    const row = makeAnnouncement({ ends_at: "2026-12-31T18:29:59.999Z" });
    expect(announcementToForm(row)).toEqual({
      title: row.title,
      message: row.message,
      linkUrl: "/events",
      linkLabel: "Register now",
      showUntil: "2026-12-31",
      published: true,
    });
  });

  it("fills empty strings for missing optional fields", () => {
    const row = makeAnnouncement({ link_url: null, link_label: null, ends_at: null });
    expect(announcementToForm(row)).toMatchObject({ linkUrl: "", linkLabel: "", showUntil: "" });
  });

  it("round-trips a saved end date", () => {
    const form = announcementToForm(makeAnnouncement({ ends_at: endOfIndiaDay("2027-01-15") }));
    expect(form.showUntil).toBe("2027-01-15");
  });
});

describe("announcementStatus", () => {
  it("is Live when published with no end date", () => {
    expect(announcementStatus({ published: true, ends_at: null })).toBe("live");
  });

  it("is Live when published and the end date is ahead", () => {
    expect(announcementStatus({ published: true, ends_at: "2026-12-10T06:00:01Z" })).toBe("live");
  });

  it("is Draft when not published", () => {
    expect(announcementStatus({ published: false, ends_at: null })).toBe("draft");
    expect(announcementStatus({ published: false, ends_at: "2027-01-01T00:00:00Z" })).toBe("draft");
  });

  it("is Ended once the end date has passed, published or not", () => {
    expect(announcementStatus({ published: true, ends_at: "2026-12-10T06:00:00Z" })).toBe("ended");
    expect(announcementStatus({ published: false, ends_at: "2026-12-01T00:00:00Z" })).toBe("ended");
  });

  it("can be asked about another moment", () => {
    const a = { published: true, ends_at: "2026-12-31T18:29:59.999Z" };
    expect(announcementStatus(a, new Date("2027-01-01T00:00:00Z"))).toBe("ended");
  });
});

describe("formatIndiaDate", () => {
  it("shows the India date", () => {
    expect(formatIndiaDate("2026-12-31T18:29:59.999Z")).toBe("31 Dec 2026");
    // 8 pm UTC on the 31st is already 1 January in India.
    expect(formatIndiaDate("2026-12-31T20:00:00Z")).toBe("1 Jan 2027");
  });
});
