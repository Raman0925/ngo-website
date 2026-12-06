import { site } from "~/content/site";
import { whatsappUrl } from "~/lib/contact-links";
import type { Drive } from "~/lib/supabase/database.types";

/** "Place, full address" — whatever we have. */
export function driveLocation(drive: Pick<Drive, "place" | "address">): string {
  return [drive.place, drive.address].filter(Boolean).join(", ");
}

/** Google Maps link for the drive: the organiser's link, or a search for the place. */
export function driveMapsUrl(drive: Pick<Drive, "place" | "address" | "maps_url">): string {
  if (drive.maps_url) return drive.maps_url;
  const query = encodeURIComponent(driveLocation(drive));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/** Spots still free, or null when the drive has no limit. Never below zero. */
export function spotsLeft(capacity: number | null, taken: number): number | null {
  if (capacity === null) return null;
  return Math.max(0, capacity - taken);
}

/** "12 spots left", "1 spot left", "Full". */
export function spotsLeftLabel(left: number): string {
  if (left === 0) return "Full";
  return `${left} ${left === 1 ? "spot" : "spots"} left`;
}

/**
 * Link to join the Sahas WhatsApp Community. If the invite link is ever removed,
 * it falls back to a WhatsApp chat asking to be added.
 */
export function communityUrl(inviteUrl: string = site.contact.whatsappCommunityUrl): string {
  return (
    inviteUrl ||
    whatsappUrl(`Hello ${site.shortName}! Please add me to the volunteers' WhatsApp Community.`)
  );
}

/** The name Google gave us for a signed-in user, or "". */
export function nameFromMetadata(metadata: Record<string, unknown> | undefined): string {
  const name = metadata?.full_name ?? metadata?.name;
  return typeof name === "string" ? name.trim() : "";
}

export type RegistrationState = "open" | "cancelled" | "started" | "full";

/** Whether visitors can still register (mirrors the checks in register_for_drive). */
export function registrationState(
  drive: Pick<Drive, "status" | "starts_at">,
  left: number | null,
  now: Date = new Date(),
): RegistrationState {
  if (drive.status === "cancelled") return "cancelled";
  if (Date.parse(drive.starts_at) <= now.getTime()) return "started";
  if (left === 0) return "full";
  return "open";
}
