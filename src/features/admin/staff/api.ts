import { requireSupabase } from "~/lib/supabase/client";
import type { StaffMember, StaffRole } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

/**
 * Data access for the Staff tab (admins only). The database functions check who may do
 * what and raise plain codes (`not_admin`, `user_not_found`, `cannot_change_self`), which
 * staffError() turns into words.
 */

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Admin",
  coordinator: "Coordinator",
};

/** What each code raised by the staff functions means, in plain words. */
const CODE_MESSAGES: Record<string, string> = {
  user_not_found:
    "No account with that email yet. Ask them to sign in once with Google on this site, then try again.",
  cannot_change_self: "You can't change your own role.",
  not_admin: "Only admins can manage staff.",
};

/** Turn an error from a staff function into a message an admin can act on. */
export function staffError(action: string, error: { message?: string; code?: string }): Error {
  const code = Object.keys(CODE_MESSAGES).find((c) => error.message?.includes(c));
  return code ? new Error(CODE_MESSAGES[code], { cause: error }) : friendlyError(action, error);
}

/** Everyone with a staff role, with their email. */
export async function listStaff(): Promise<StaffMember[]> {
  const { data, error } = await requireSupabase().rpc("list_staff");
  if (error) throw staffError("load staff", error);
  return data ?? [];
}

/** Give someone a role, or change the role they already have. */
export async function addStaff(email: string, role: StaffRole): Promise<void> {
  const { error } = await requireSupabase().rpc("add_staff", { p_email: email, p_role: role });
  if (error) throw staffError("save the staff member", error);
}

/** Take away someone's staff role. Their account stays. */
export async function removeStaff(userId: string): Promise<void> {
  const { error } = await requireSupabase().rpc("remove_staff", { p_user_id: userId });
  if (error) throw staffError("remove the staff member", error);
}
