import { getSupabase } from "~/lib/supabase/client";
import type { Announcement } from "~/lib/supabase/database.types";

/** How many announcements the home page shows at most. */
const HOME_ANNOUNCEMENTS_LIMIT = 3;

/** The parts of an announcement visitors see. */
export type PublicAnnouncement = Pick<
  Announcement,
  "id" | "title" | "message" | "link_url" | "link_label"
>;

/**
 * Live announcements (published, not ended), newest first. Returns [] when this build has no
 * Supabase settings; throws the Supabase error if the request fails.
 *
 * Row-level security already hides drafts and ended ones from visitors, but signed-in staff
 * may read every row, so the same rules are repeated here to keep drafts off the home page.
 */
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

/**
 * True for a link to a page on this site ("/events"), which opens without reloading.
 * "//other-site" and "/\other-site" lead to another website, so they don't count.
 */
export const isInternalLink = (url: string) => /^\/[^/\\]/.test(url);

/**
 * True for a link the home page may turn into a button: a page on this site or an https://
 * link. The database checks this too; checking again means a bad value never becomes a link.
 */
export const isSafeLink = (url: string) => isInternalLink(url) || url.startsWith("https://");
