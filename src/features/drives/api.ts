import { requireSupabase } from "~/lib/supabase/client";
import type { Drive } from "~/lib/supabase/database.types";
import { normalizePhone, type RegistrationValues } from "./shared";

/** How many completed drives the "Past drives" section shows. */
export const PAST_DRIVES_LIMIT = 12;

/** Open and cancelled drives that haven't ended yet, soonest first. */
export async function listUpcomingDrives(now: Date = new Date()): Promise<Drive[]> {
  const { data, error } = await requireSupabase()
    .from("drives")
    .select("*")
    .in("status", ["published", "cancelled"])
    .gte("ends_at", now.toISOString())
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return data;
}

/** Completed drives with their results, most recent first. */
export async function listPastDrives(limit: number = PAST_DRIVES_LIMIT): Promise<Drive[]> {
  const { data, error } = await requireSupabase()
    .from("drives")
    .select("*")
    .eq("status", "completed")
    .order("starts_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

/** People already registered per drive id (party sizes included). Drives with none are left out. */
export async function spotsTaken(driveIds: string[]): Promise<Record<string, number>> {
  if (driveIds.length === 0) return {};
  const { data, error } = await requireSupabase().rpc("drive_spots_taken", {
    p_drive_ids: driveIds,
  });
  if (error) throw error;
  const taken: Record<string, number> = {};
  for (const row of data) taken[row.drive_id] = row.taken;
  return taken;
}

/**
 * Register for a drive. Returns the new registration id.
 * Throws the Supabase error; turn it into a message with registrationErrorMessage().
 */
export async function registerForDrive(
  driveId: string,
  values: RegistrationValues,
): Promise<string> {
  const { data, error } = await requireSupabase().rpc("register_for_drive", {
    p_drive_id: driveId,
    p_name: values.name,
    p_phone: normalizePhone(values.phone) ?? values.phone,
    p_area: values.area,
    p_party_size: values.partySize,
  });
  if (error) throw error;
  return data;
}

export type SavedDetails = { name: string; phone: string; area: string };

/** Details from the signed-in volunteer's most recent registration, to prefill the form. */
export async function myLatestRegistration(userId: string): Promise<SavedDetails | null> {
  const { data, error } = await requireSupabase()
    .from("registrations")
    .select("name, phone, area")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? { name: data.name, phone: data.phone, area: data.area ?? "" } : null;
}
