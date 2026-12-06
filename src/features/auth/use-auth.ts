import type { User } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "~/lib/supabase/client";
import type { StaffRole } from "~/lib/supabase/database.types";

export type AuthStatus = "loading" | "signed-out" | "signed-in" | "unavailable";

export interface AuthState {
  status: AuthStatus;
  user: User | null;
  /** Staff role, or null for volunteers and visitors. */
  role: StaffRole | null;
}

/**
 * Current sign-in state. Login is optional for volunteers; staff need it for /admin.
 * Returns "unavailable" when this build has no Supabase settings.
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null, role: null });

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setState({ status: "unavailable", user: null, role: null });
      return;
    }
    let active = true;
    // Bumped whenever the user changes, so a slow role lookup for an earlier user is ignored.
    let sequence = 0;
    let currentUserId: string | null | undefined; // undefined until the first event
    // The last role we read successfully, kept if a later lookup for the same user fails.
    let lastRole: { userId: string; role: StaffRole | null } | null = null;

    const lookUpRole = async (user: User, mySequence: number) => {
      // RLS only lets a user read their own staff row.
      const { data, error } = await supabase
        .from("staff")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!active || mySequence !== sequence) return;
      if (!error) lastRole = { userId: user.id, role: data?.role ?? null };
      const role = lastRole?.userId === user.id ? lastRole.role : null;
      setState({ status: "signed-in", user, role });
    };

    // onAuthStateChange fires INITIAL_SESSION straight away, so no separate getSession() call.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      const userId = user?.id ?? null;
      if (userId === currentUserId) {
        // Same person (e.g. TOKEN_REFRESHED): keep the role, just take the fresh user object.
        if (user) setState((s) => (s.status === "signed-in" ? { ...s, user } : s));
        return;
      }
      currentUserId = userId;
      const mySequence = ++sequence;
      if (!user) {
        setState({ status: "signed-out", user: null, role: null });
        return;
      }
      // Supabase advises against awaiting other calls inside this callback, so defer it.
      setTimeout(() => void lookUpRole(user, mySequence), 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  /** Start Google sign-in. Throws if it couldn't start, so the caller can show a message. */
  const signInWithGoogle = useCallback(async (returnTo: string) => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Sign-in isn't available");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${returnTo}` },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase()?.auth.signOut();
  }, []);

  return { ...state, signInWithGoogle, signOut };
}
