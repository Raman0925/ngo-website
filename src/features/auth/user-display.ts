import type { User } from "@supabase/supabase-js";
import { nameFromMetadata } from "~/features/drives/helpers";

/** Name from the Google profile, else the part of the email before "@". */
export function displayName(user: Pick<User, "email" | "user_metadata">): string {
  return nameFromMetadata(user.user_metadata) || user.email?.split("@")[0] || "";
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
