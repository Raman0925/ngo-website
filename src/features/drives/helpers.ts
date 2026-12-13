import { site } from "~/content/site";
import { whatsappUrl } from "~/lib/contact-links";
import type { Drive } from "~/lib/supabase/database.types";

export function driveLocation(drive: Pick<Drive, "place" | "address">): string {
  return [drive.place, drive.address].filter(Boolean).join(", ");
}

export function driveMapsUrl(drive: Pick<Drive, "place" | "address" | "maps_url">): string {
  if (drive.maps_url) return drive.maps_url;
  const query = encodeURIComponent(driveLocation(drive));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function spotsLeft(capacity: number | null, taken: number): number | null {
  if (capacity === null) return null;
  return Math.max(0, capacity - taken);
}

export function spotsLeftLabel(left: number): string {
  if (left === 0) return "Full";
  return `${left} ${left === 1 ? "spot" : "spots"} left`;
}

export function communityUrl(inviteUrl: string = site.contact.whatsappCommunityUrl): string {
  return (
    inviteUrl ||
    whatsappUrl(`Hello ${site.shortName}! Please add me to the volunteers' WhatsApp Community.`)
  );
}

export function nameFromMetadata(metadata: Record<string, unknown> | undefined): string {
  const name = metadata?.full_name ?? metadata?.name;
  return typeof name === "string" ? name.trim() : "";
}

export type RegistrationState = "open" | "cancelled" | "started" | "full";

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
