import { requireSupabase } from "~/lib/supabase/client";
import type { StaffMember, StaffRole } from "~/lib/supabase/database.types";
import { friendlyError } from "../api";

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Admin",
  coordinator: "Coordinator",
};

const CODE_MESSAGES: Record<string, string> = {
  user_not_found:
    "No account with that email yet. Ask them to sign in once with Google on this site, then try again.",
  cannot_change_self: "You can't change your own role.",
  not_admin: "Only admins can manage staff.",
};

export function staffError(action: string, error: { message?: string; code?: string }): Error {
  const code = Object.keys(CODE_MESSAGES).find((c) => error.message?.includes(c));
  return code ? new Error(CODE_MESSAGES[code], { cause: error }) : friendlyError(action, error);
}

export async function listStaff(): Promise<StaffMember[]> {
  const { data, error } = await requireSupabase().rpc("list_staff");
  if (error) throw staffError("load staff", error);
  return data ?? [];
}

export async function addStaff(email: string, role: StaffRole): Promise<void> {
  const { error } = await requireSupabase().rpc("add_staff", { p_email: email, p_role: role });
  if (error) throw staffError("save the staff member", error);
}

export async function removeStaff(userId: string): Promise<void> {
  const { error } = await requireSupabase().rpc("remove_staff", { p_user_id: userId });
  if (error) throw staffError("remove the staff member", error);
}
