import { LogOut, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { EmptyState } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/primitives";
import { useAuth } from "~/features/auth/use-auth";
import { nameFromMetadata } from "~/features/drives/helpers";
import { WhatsAppCommunityButton } from "~/features/drives/whatsapp-community";
import { ROUTES } from "~/lib/routes";
import { MyDrives } from "./my-drives";
import { SignInPanel } from "./sign-in-panel";

/** /account: optional Google sign-in for volunteers, then their drives. */
export function AccountView() {
  const { status, user, role, signInWithGoogle, signOut } = useAuth();

  if (status === "loading")
    return (
      <div role="status" className="mx-auto max-w-lg">
        <span className="sr-only">Checking your sign-in…</span>
        <Skeleton className="h-64" />
      </div>
    );

  if (status === "unavailable")
    return (
      <EmptyState title="Sign-in isn't available right now">
        <p>You can still register for drives without an account.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="secondary">
            <Link to={ROUTES.events}>See upcoming drives</Link>
          </Button>
          <WhatsAppCommunityButton />
        </div>
      </EmptyState>
    );

  if (status === "signed-out" || !user)
    return <SignInPanel onSignIn={() => signInWithGoogle(ROUTES.account)} />;

  const firstName = nameFromMetadata(user.user_metadata).split(" ")[0];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">
            {firstName ? `Namaste, ${firstName}!` : "Namaste!"}
          </h2>
          {user.email && <p className="text-ink-soft">Signed in as {user.email}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {role && (
            <Button asChild variant="brand" size="sm">
              <Link to={ROUTES.admin}>
                <ShieldCheck aria-hidden /> Staff dashboard
              </Link>
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => void signOut()}>
            <LogOut aria-hidden /> Sign out
          </Button>
        </div>
      </div>
      <MyDrives userId={user.id} />
    </div>
  );
}
