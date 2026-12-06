import { describe, expect, it } from "vitest";
import { requireSupabase, supabaseConfig } from "~/lib/supabase/client";

describe("supabaseConfig", () => {
  it("returns the URL and publishable key when both are set", () => {
    expect(
      supabaseConfig({
        VITE_SUPABASE_URL: "https://abc.supabase.co",
        VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({ url: "https://abc.supabase.co", key: "sb_publishable_x" });
  });

  it.each([
    {},
    { VITE_SUPABASE_URL: "https://abc.supabase.co" },
    { VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" },
    { VITE_SUPABASE_URL: "", VITE_SUPABASE_PUBLISHABLE_KEY: "" },
  ])("returns null when settings are missing: %o", (env) => {
    expect(supabaseConfig(env)).toBeNull();
  });
});

describe("requireSupabase", () => {
  it("throws a clear error when Supabase isn't configured", () => {
    expect(() => requireSupabase()).toThrow("Supabase is not configured");
  });
});
