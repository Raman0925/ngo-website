import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type Supabase = SupabaseClient<Database>;

/** Public project settings. The publishable key is safe in the browser: RLS protects the data. */
export function supabaseConfig(env: Record<string, unknown> = import.meta.env ?? {}) {
  const url = typeof env.VITE_SUPABASE_URL === "string" ? env.VITE_SUPABASE_URL : "";
  const key =
    typeof env.VITE_SUPABASE_PUBLISHABLE_KEY === "string" ? env.VITE_SUPABASE_PUBLISHABLE_KEY : "";
  return url && key ? { url, key } : null;
}

let client: Supabase | null = null;

/**
 * The shared Supabase client, or null when this build has no Supabase settings (callers show
 * a friendly fallback). Only call it in the browser: inside effects or event handlers.
 */
export function getSupabase(): Supabase | null {
  if (client) return client;
  const config = supabaseConfig();
  if (!config || typeof window === "undefined") return null;
  client = createClient<Database>(config.url, config.key, {
    auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true },
  });
  return client;
}

/** Like getSupabase(), but throws when Supabase isn't set up. For data functions behind a UI check. */
export function requireSupabase(): Supabase {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}
