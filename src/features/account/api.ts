import { requireSupabase } from "~/lib/supabase/client";
import type { Drive, Registration } from "~/lib/supabase/database.types";

export type MyRegistration = Pick<Registration, "id" | "party_size" | "created_at"> & {
  /** Null if the drive is no longer visible (e.g. moved back to draft). */
  drive: Drive | null;
};

/** The signed-in volunteer's registrations, each with its drive (sort with splitByDate). */
export async function listMyRegistrations(userId: string): Promise<MyRegistration[]> {
  const { data, error } = await requireSupabase()
    .from("registrations")
    .select("id, party_size, created_at, drive:drives(*)")
    .eq("user_id", userId);
  if (error) throw error;
  return data;
}

/**
 * Cancel one of your own registrations. The database only allows this before the drive starts,
 * so "nothing deleted" means it was too late.
 */
export async function cancelRegistration(registrationId: string): Promise<void> {
  const { data, error } = await requireSupabase()
    .from("registrations")
    .delete()
    .eq("id", registrationId)
    .select("id");
  if (error) throw error;
  if (data.length === 0) throw new Error("cancel_not_allowed");
}

/** Split registrations into upcoming (soonest first) and past (most recent first). */
export function splitByDate(registrations: MyRegistration[], now: Date = new Date()) {
  const t = now.getTime();
  const isUpcoming = (r: MyRegistration) => r.drive !== null && Date.parse(r.drive.ends_at) >= t;
  const startOf = (r: MyRegistration) => r.drive?.starts_at ?? "";
  return {
    upcoming: registrations.filter(isUpcoming).sort((a, b) => startOf(a).localeCompare(startOf(b))),
    past: registrations
      .filter((r) => !isUpcoming(r))
      .sort((a, b) => startOf(b).localeCompare(startOf(a))),
  };
}
