import { getSupabase } from "~/lib/supabase/client";
import type { Announcement } from "~/lib/supabase/database.types";

const HOME_ANNOUNCEMENTS_LIMIT = 3;

export type PublicAnnouncement = Pick<
  Announcement,
  "id" | "title" | "message" | "link_url" | "link_label"
>;

export async function listLiveAnnouncements(
  limit: number = HOME_ANNOUNCEMENTS_LIMIT,
  now: Date = new Date(),
): Promise<PublicAnnouncement[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, message, link_url, link_label")
    .eq("published", true)
    .or(`ends_at.is.null,ends_at.gt.${now.toISOString()}`)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export const isInternalLink = (url: string) => /^\/[^/\\]/.test(url);

export const isSafeLink = (url: string) => isInternalLink(url) || url.startsWith("https://");
