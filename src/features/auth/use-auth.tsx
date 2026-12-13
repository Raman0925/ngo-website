import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabase } from "~/lib/supabase/client";
import type { StaffRole } from "~/lib/supabase/database.types";

export type AuthStatus = "loading" | "signed-out" | "signed-in" | "unavailable";

export interface AuthState {
  status: AuthStatus;
  user: User | null;
  role: StaffRole | null;
}

type AuthValue = AuthState & {
  signInWithGoogle: (returnTo: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={useAuthSource(true)}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const shared = useContext(AuthContext);
  const own = useAuthSource(shared === null);
  return shared ?? own;
}

function useAuthSource(enabled: boolean): AuthValue {
  const [state, setState] = useState<AuthState>({ status: "loading", user: null, role: null });

  useEffect(() => {
    if (!enabled) return;
    const supabase = getSupabase();
    if (!supabase) {
      setState({ status: "unavailable", user: null, role: null });
      return;
    }
    let active = true;
    let sequence = 0;
    let currentUserId: string | null | undefined;
    let lastRole: { userId: string; role: StaffRole | null } | null = null;

    const lookUpRole = async (user: User, mySequence: number) => {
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

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      const userId = user?.id ?? null;
      if (userId === currentUserId) {
        if (user) setState((s) => (s.status === "signed-in" ? { ...s, user } : s));
        return;
      }
      currentUserId = userId;
      const mySequence = ++sequence;
      if (!user) {
        setState({ status: "signed-out", user: null, role: null });
        return;
      }
      setTimeout(() => void lookUpRole(user, mySequence), 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [enabled]);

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
