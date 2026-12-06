import type { Drive } from "~/lib/supabase/database.types";
import { makeDrive as baseDrive } from "./fake-supabase";

export { makeRegistration } from "./fake-supabase";

/**
 * The drive the admin tests use: Mon 14 Dec 2026, 7–9 am India time, capacity 50.
 * Override only what a test cares about.
 */
export function makeDrive(overrides: Partial<Drive> = {}): Drive {
  return baseDrive({
    id: "drive-1",
    title: "Tree plantation at Sector 10 park",
    starts_at: "2026-12-14T01:30:00+00:00",
    ends_at: "2026-12-14T03:30:00+00:00",
    place: "Sector 10 park",
    address: "Sector 10, Kurukshetra",
    maps_url: "https://maps.app.goo.gl/abc123",
    meeting_point: "Main gate",
    what_to_bring: "Water bottle, cap",
    description: "Plant 200 neem saplings with us.",
    capacity: 50,
    created_at: "2026-12-01T10:00:00+00:00",
    updated_at: "2026-12-01T10:00:00+00:00",
    ...overrides,
  });
}
