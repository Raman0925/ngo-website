import { requireSupabase } from "~/lib/supabase/client";
import type { Drive, DriveInsert, Registration } from "~/lib/supabase/database.types";

/**
 * Data access for the staff dashboard. Each function throws an Error with a plain-words
 * message when something goes wrong, so components only need one try/catch.
 * Row-level security on the database is what actually decides who may do what.
 * (People registered per drive come from spotsTaken() in ~/features/drives/api.)
 */

interface DbError {
  message?: string;
  code?: string;
}

/**
 * Turn a Supabase error into a message staff can act on. The raw error is kept as `cause`
 * for the browser console, but never shown on screen.
 */
export function friendlyError(action: string, error: DbError): Error {
  const raw = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();
  let reason = "Please try again.";
  if (/failed to fetch|networkerror|network request failed|load failed|fetch failed/.test(raw)) {
    reason = "Check your internet connection and try again.";
  } else if (/42501|permission denied|row-level security/.test(raw)) {
    reason = "Your account isn't allowed to do this.";
  } else if (/23514|check constraint/.test(raw)) {
    reason = "Some details aren't allowed. Please check the form and try again.";
  }
  return new Error(`Could not ${action}. ${reason}`, { cause: error });
}

/** Every drive, any status, newest first. */
export async function listAllDrives(): Promise<Drive[]> {
  const { data, error } = await requireSupabase()
    .from("drives")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) throw friendlyError("load drives", error);
  return data ?? [];
}

/** Create a drive (no id) or update an existing one. Returns the saved row. */
export async function saveDrive(values: DriveInsert, id?: string): Promise<Drive> {
  const drives = requireSupabase().from("drives");
  const { data, error } = id
    ? await drives.update(values).eq("id", id).select().single()
    : await drives.insert(values).select().single();
  if (error) throw friendlyError("save the drive", error);
  return data;
}

/** Delete a drive and its registrations (admins only). */
export async function deleteDrive(id: string): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("drives")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error) throw friendlyError("delete the drive", error);
  // Row-level security silently skips rows you may not delete.
  if (count === 0) throw new Error("Could not delete the drive. Only admins can delete drives.");
}

/** Registrations for one drive, in sign-up order. */
export async function listRegistrations(driveId: string): Promise<Registration[]> {
  const { data, error } = await requireSupabase()
    .from("registrations")
    .select("*")
    .eq("drive_id", driveId)
    .order("created_at", { ascending: true });
  if (error) throw friendlyError("load registrations", error);
  return data ?? [];
}

/** Mark whether a registration turned up. Only the `attended` column is writable. */
export async function setAttended(registrationId: string, attended: boolean): Promise<void> {
  const { error, count } = await requireSupabase()
    .from("registrations")
    .update({ attended }, { count: "exact" })
    .eq("id", registrationId);
  if (error) throw friendlyError("update attendance", error);
  if (count === 0) throw new Error("Could not update attendance. Please reload and try again.");
}
