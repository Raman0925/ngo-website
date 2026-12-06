import { describe, expect, it } from "vitest";
import { googleCalendarUrl, toIcsEvent } from "~/features/drives/calendar";
import {
  communityUrl,
  driveLocation,
  driveMapsUrl,
  nameFromMetadata,
  registrationState,
  spotsLeft,
  spotsLeftLabel,
} from "~/features/drives/helpers";
import { buildIcs } from "~/lib/ics";
import { makeDrive } from "./support/fake-supabase";

describe("spotsLeft", () => {
  it("is null when the drive has no limit", () => {
    expect(spotsLeft(null, 40)).toBeNull();
  });

  it("subtracts the people already registered", () => {
    expect(spotsLeft(30, 12)).toBe(18);
  });

  it("never goes below zero", () => {
    expect(spotsLeft(10, 12)).toBe(0);
  });
});

describe("spotsLeftLabel", () => {
  it.each([
    [0, "Full"],
    [1, "1 spot left"],
    [7, "7 spots left"],
  ])("%i → %s", (left, label) => {
    expect(spotsLeftLabel(left)).toBe(label);
  });
});

describe("registrationState", () => {
  const now = new Date("2026-12-06T00:00:00Z");
  const future = makeDrive({ starts_at: "2026-12-13T01:30:00Z" });

  it("is open for a published future drive with room", () => {
    expect(registrationState(future, null, now)).toBe("open");
    expect(registrationState(future, 3, now)).toBe("open");
  });

  it("is full when no spots are left", () => {
    expect(registrationState(future, 0, now)).toBe("full");
  });

  it("is cancelled for cancelled drives", () => {
    expect(registrationState({ ...future, status: "cancelled" }, 3, now)).toBe("cancelled");
  });

  it("is started once the drive has begun", () => {
    const started = { ...future, starts_at: "2026-12-05T23:00:00Z" };
    expect(registrationState(started, 3, now)).toBe("started");
  });
});

describe("driveLocation and driveMapsUrl", () => {
  it("joins the place and address", () => {
    expect(driveLocation({ place: "Tilyar Lake", address: "Delhi Road" })).toBe(
      "Tilyar Lake, Delhi Road",
    );
    expect(driveLocation({ place: "Tilyar Lake", address: null })).toBe("Tilyar Lake");
  });

  it("uses the organiser's maps link when there is one", () => {
    const drive = makeDrive({ maps_url: "https://maps.app.goo.gl/abc" });
    expect(driveMapsUrl(drive)).toBe("https://maps.app.goo.gl/abc");
  });

  it("otherwise searches Google Maps for the place", () => {
    const drive = makeDrive({ place: "Tilyar Lake", address: "Rohtak", maps_url: null });
    expect(driveMapsUrl(drive)).toBe(
      "https://www.google.com/maps/search/?api=1&query=Tilyar%20Lake%2C%20Rohtak",
    );
  });
});

describe("communityUrl", () => {
  it("uses the Community invite link when the team has shared it", () => {
    expect(communityUrl("https://chat.whatsapp.com/abc")).toBe("https://chat.whatsapp.com/abc");
  });

  it("falls back to a WhatsApp chat asking to be added", () => {
    const url = communityUrl("");
    expect(url).toMatch(/^https:\/\/wa\.me\/917404112023\?text=/);
    expect(decodeURIComponent(url)).toContain("WhatsApp Community");
  });
});

describe("nameFromMetadata", () => {
  it.each([
    [{ full_name: " Asha Rani " }, "Asha Rani"],
    [{ name: "Asha" }, "Asha"],
    [{ full_name: 42 }, ""],
    [{}, ""],
    [undefined, ""],
  ])("%o → %s", (metadata, expected) => {
    expect(nameFromMetadata(metadata)).toBe(expected);
  });
});

describe("calendar links", () => {
  const drive = makeDrive({
    id: "d1",
    title: "Clean-up, Sector 4",
    starts_at: "2026-12-13T01:30:00Z",
    ends_at: "2026-12-13T03:30:00Z",
  });

  it("builds a Google Calendar link with UTC times and the location", () => {
    const url = new URL(googleCalendarUrl(drive));
    expect(url.origin).toBe("https://calendar.google.com");
    expect(url.searchParams.get("text")).toBe("Clean-up, Sector 4");
    expect(url.searchParams.get("dates")).toBe("20261213T013000Z/20261213T033000Z");
    expect(url.searchParams.get("location")).toBe("Tilyar Lake, Delhi Road, Rohtak");
    expect(url.searchParams.get("details")).toContain("Meeting point: Main gate");
  });

  it("turns a drive into an .ics event", () => {
    const ics = buildIcs(toIcsEvent(drive), new Date("2026-12-01T00:00:00Z"));
    expect(ics).toContain("UID:drive-d1@sahaswelfaresociety.in");
    expect(ics).toContain("SUMMARY:Clean-up\\, Sector 4");
    expect(ics).toContain("DTSTART:20261213T013000Z");
    expect(ics).toContain("What to bring: Water bottle and a cap");
  });
});
