import { describe, expect, it } from "vitest";
import { groupDrives, tabFor } from "~/features/admin/drive-groups";
import {
  formatPhone,
  matchesSearch,
  registrationTotals,
  telLink,
  whatsappLink,
} from "~/features/admin/registrations";
import type { DriveStatus } from "~/lib/supabase/database.types";
import { makeDrive, makeRegistration } from "./support/admin-fixtures";

const now = new Date("2026-12-10T06:00:00Z");

/** A drive on the given UTC day, 7–9 am India time. */
const driveOn = (id: string, day: string, status: DriveStatus = "published") =>
  makeDrive({
    id,
    status,
    starts_at: `${day}T01:30:00Z`,
    ends_at: `${day}T03:30:00Z`,
  });

describe("tabFor", () => {
  it("puts every draft in Drafts, even old ones", () => {
    expect(tabFor(makeDrive({ status: "draft" }), now)).toBe("drafts");
    expect(tabFor(makeDrive({ status: "draft", ends_at: "2020-01-01T00:00:00Z" }), now)).toBe(
      "drafts",
    );
  });

  it("puts a drive that hasn't ended in Upcoming", () => {
    expect(tabFor(makeDrive({ ends_at: "2026-12-14T03:30:00Z" }), now)).toBe("upcoming");
  });

  it("keeps a drive that is happening right now in Upcoming", () => {
    expect(tabFor(makeDrive({ ends_at: now.toISOString() }), now)).toBe("upcoming");
  });

  it("puts a finished drive in Past", () => {
    expect(tabFor(makeDrive({ ends_at: "2026-12-10T05:59:59Z" }), now)).toBe("past");
  });

  it("puts cancelled and completed drives by date, like published ones", () => {
    expect(tabFor(makeDrive({ status: "cancelled", ends_at: "2026-12-20T00:00:00Z" }), now)).toBe(
      "upcoming",
    );
    expect(tabFor(makeDrive({ status: "completed", ends_at: "2026-12-01T00:00:00Z" }), now)).toBe(
      "past",
    );
  });
});

describe("groupDrives", () => {
  it("splits and sorts drives for each tab", () => {
    const drives = [
      driveOn("past-old", "2026-11-01"),
      driveOn("soon", "2026-12-14"),
      driveOn("draft-late", "2027-01-10", "draft"),
      driveOn("later", "2026-12-28"),
      driveOn("past-recent", "2026-12-07"),
      driveOn("draft-early", "2026-12-20", "draft"),
    ];
    const groups = groupDrives(drives, now);
    const ids = (list: { id: string }[]) => list.map((d) => d.id);
    expect(ids(groups.upcoming)).toEqual(["soon", "later"]); // soonest first
    expect(ids(groups.drafts)).toEqual(["draft-early", "draft-late"]);
    expect(ids(groups.past)).toEqual(["past-recent", "past-old"]); // most recent first
  });

  it("returns empty lists when there are no drives", () => {
    expect(groupDrives([], now)).toEqual({ upcoming: [], drafts: [], past: [] });
  });

  it("doesn't reorder the list it was given", () => {
    const drives = [driveOn("b", "2026-12-28"), driveOn("a", "2026-12-14")];
    groupDrives(drives, now);
    expect(drives.map((d) => d.id)).toEqual(["b", "a"]);
  });
});

describe("registrationTotals", () => {
  it("is all zeros for no registrations", () => {
    expect(registrationTotals([])).toEqual({ registrations: 0, people: 0, attended: 0 });
  });

  it("counts sign-ups, people (party sizes) and people who attended", () => {
    const totals = registrationTotals([
      makeRegistration({ id: "1", party_size: 1, attended: true }),
      makeRegistration({ id: "2", party_size: 4, attended: true }),
      makeRegistration({ id: "3", party_size: 2, attended: false }),
      makeRegistration({ id: "4", party_size: 3, attended: null }),
    ]);
    expect(totals).toEqual({ registrations: 4, people: 10, attended: 5 });
  });
});

describe("contact links", () => {
  it("builds a tel: link with the India country code", () => {
    expect(telLink("9876543210")).toBe("tel:+919876543210");
  });

  it("builds a wa.me link with 91 in front", () => {
    expect(whatsappLink("9876543210")).toBe("https://wa.me/919876543210");
  });

  it("formats a 10-digit number in two groups", () => {
    expect(formatPhone("9876543210")).toBe("98765 43210");
  });

  it("leaves anything else as it is", () => {
    expect(formatPhone("12345")).toBe("12345");
  });
});

describe("matchesSearch", () => {
  const asha = makeRegistration({ name: "Asha Verma", phone: "9876543210" });

  it.each(["", "   "])("matches everyone for an empty search %j", (search) => {
    expect(matchesSearch(asha, search)).toBe(true);
  });

  it.each(["asha", "VERMA", " sha ve "])("matches part of the name in any case: %j", (search) => {
    expect(matchesSearch(asha, search)).toBe(true);
  });

  it.each(["98765", "98765 43210", "98765-43210", "43210"])(
    "matches part of the phone number: %j",
    (search) => {
      expect(matchesSearch(asha, search)).toBe(true);
    },
  );

  it.each(["Ravi", "12345", "asha 9", "+", "-"])("doesn't match %j", (search) => {
    expect(matchesSearch(asha, search)).toBe(false);
  });
});
