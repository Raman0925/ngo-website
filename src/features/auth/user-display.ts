import type { User } from "@supabase/supabase-js";

/** Name from the Google profile, else the part of the email before "@". */
export function displayName(user: Pick<User, "email" | "user_metadata">): string {
  const metadata: Record<string, unknown> = user.user_metadata ?? {};
  const name = metadata.full_name ?? metadata.name;
  if (typeof name === "string" && name.trim()) return name.trim();
  return user.email?.split("@")[0] ?? "";
}

/** Google profile photo URL, or null if there isn't a safe (https) one. */
export function avatarUrl(user: Pick<User, "user_metadata">): string | null {
  const metadata: Record<string, unknown> = user.user_metadata ?? {};
  const url = metadata.avatar_url ?? metadata.picture;
  return typeof url === "string" && url.startsWith("https://") ? url : null;
}

/** One capital letter for when there's no photo. */
export function initial(user: Pick<User, "email" | "user_metadata">): string {
  return (displayName(user).charAt(0) || "?").toUpperCase();
}
