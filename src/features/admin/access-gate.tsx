import { LogIn, LogOut } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/primitives";
import { useAuth } from "~/features/auth/use-auth";
import type { StaffRole } from "~/lib/supabase/database.types";

export interface StaffSession {
  role: StaffRole;
  email: string;
  signOut: () => Promise<void>;
}

/**
 * Shows the dashboard only to signed-in staff; everyone else gets a short explanation.
 * This is just a friendlier screen: row-level security in the database is the real lock.
 */
export function AccessGate({ children }: { children: (session: StaffSession) => ReactNode }) {
  const { status, user, role, signInWithGoogle, signOut } = useAuth();

  if (status === "loading") {
    return (
      <p role="status" className="text-ink-soft">
        Checking your sign-in…
      </p>
    );
  }

  if (status === "unavailable") {
    return (
      <GateCard title="Admin isn't set up on this site">
        <p>The staff dashboard needs the Supabase settings, which this build doesn't have.</p>
      </GateCard>
    );
  }

  if (status === "signed-out" || !user) {
    return <SignInCard onSignIn={() => signInWithGoogle("/admin")} />;
  }

  if (!role) {
    return (
      <GateCard title="No staff access yet">
        <p>
          You're signed in as <strong>{user.email}</strong>. Your account doesn't have staff access
          yet. Ask an admin to add you.
        </p>
        <Button variant="secondary" size="sm" className="mt-5" onClick={() => void signOut()}>
          <LogOut aria-hidden />
          Sign out
        </Button>
      </GateCard>
    );
  }

  return <>{children({ role, email: user.email ?? "", signOut })}</>;
}

function GateCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="max-w-lg p-6 sm:p-8">
      <h2 className="text-(length:--text-h3) font-semibold">{title}</h2>
      <div className="text-ink-soft mt-3">{children}</div>
    </Card>
  );
}

function SignInCard({ onSignIn }: { onSignIn: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const signIn = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onSignIn(); // Normally the page leaves for Google here.
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <GateCard title="Staff sign-in">
      <p>Sahas staff and coordinators: sign in with your Google account to manage drives.</p>
      <Button variant="brand" className="mt-5" onClick={() => void signIn()} disabled={busy}>
        <LogIn aria-hidden />
        Continue with Google
      </Button>
      {failed && (
        <p role="alert" className="text-danger mt-3 text-sm font-medium">
          We couldn't start Google sign-in. Please try again.
        </p>
      )}
    </GateCard>
  );
}
