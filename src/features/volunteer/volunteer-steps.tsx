import { useQuery } from "@tanstack/react-query";
import { Check, LogIn } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/primitives";
import { splitByDate } from "~/features/account/api";
import { myRegistrationsQuery } from "~/features/account/queries";
import { useAuth, type AuthState } from "~/features/auth/use-auth";
import { useGoogleSignIn } from "~/features/auth/use-google-sign-in";
import { displayName } from "~/features/auth/user-display";
import { UpcomingDrives } from "~/features/drives/drive-lists";
import { useDrives } from "~/features/drives/use-drives";
import { WhatsAppCommunityButton } from "~/features/drives/whatsapp-community";
import { cn } from "~/lib/cn";
import { ROUTES } from "~/lib/routes";

export function VolunteerSteps() {
  const auth = useAuth();
  const { state, reload } = useDrives();
  const [registeredNow, setRegisteredNow] = useState(false);
  const userId = auth.status === "signed-in" ? auth.user?.id : undefined;
  const mine = useQuery({ ...myRegistrationsQuery(userId ?? ""), enabled: !!userId });
  const booked = mine.data ? splitByDate(mine.data).upcoming.length : 0;

  return (
    <ol className="space-y-6">
      <Step number={1} title="Sign up with Google (optional)" done={auth.status === "signed-in"}>
        <AccountStep auth={auth} />
      </Step>

      <Step number={2} title="Pick a drive and register" done={booked > 0 || registeredNow} wide>
        {booked > 0 ? (
          <p className="text-success mb-6 font-semibold">
            You&apos;re booked for {booked === 1 ? "1 upcoming drive" : `${booked} upcoming drives`}
            .{" "}
            <Link to={ROUTES.account} className="text-brand underline">
              See my drives
            </Link>
          </p>
        ) : (
          registeredNow && (
            <p className="text-success mb-6 font-semibold">
              You&apos;re registered. See you at the drive!
            </p>
          )
        )}
        <UpcomingDrives
          state={state}
          user={auth.user}
          onRegistered={() => setRegisteredNow(true)}
          onRetry={reload}
          showCommunityLink={false}
        />
      </Step>

      <Step number={3} title="Join the WhatsApp Community">
        <p className="text-ink-soft">
          New drives are announced there first, along with reminders and photos from the day.
        </p>
        <WhatsAppCommunityButton className="mt-5" />
      </Step>
    </ol>
  );
}

function AccountStep({ auth }: { auth: AuthState }) {
  const { signIn, error } = useGoogleSignIn(ROUTES.volunteer);

  if (auth.status === "loading")
    return (
      <div role="status">
        <span className="sr-only">Checking your sign-in…</span>
        <Skeleton className="h-12 max-w-sm" />
      </div>
    );

  if (auth.status === "unavailable")
    return (
      <p className="text-ink-soft">
        Sign-up isn&apos;t available right now. Join the WhatsApp Community below to hear about the
        next drive.
      </p>
    );

  if (auth.status === "signed-in" && auth.user)
    return (
      <p>
        You&apos;re signed in as <strong>{displayName(auth.user)}</strong>. Your details are filled
        in when you register.{" "}
        <Link to={ROUTES.account} className="text-brand font-semibold underline">
          My drives
        </Link>
      </p>
    );

  return (
    <>
      <p className="text-ink-soft">
        Optional, and it takes a few seconds. Your details are filled in for you, and you can see or
        cancel the drives you join. You can also register without an account.
      </p>
      <Button type="button" size="lg" className="mt-5" onClick={() => void signIn()}>
        <LogIn aria-hidden /> Continue with Google
      </Button>
      {error && (
        <p role="alert" className="text-danger mt-3 text-sm font-medium">
          {error}
        </p>
      )}
    </>
  );
}

interface StepProps {
  number: number;
  title: string;
  done?: boolean;
  wide?: boolean;
  children: ReactNode;
}

function Step({ number, title, done = false, wide = false, children }: StepProps) {
  return (
    <li className="border-line shadow-soft rounded-3xl border bg-white p-4 sm:p-8">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-white",
            done ? "bg-success" : "bg-accent",
          )}
        >
          {done ? <Check className="size-5" /> : number}
        </span>
        <h2 className="text-xl font-semibold sm:text-2xl">
          <span className="sr-only">Step {number}: </span>
          {title}
          {done && <span className="sr-only"> (done)</span>}
        </h2>
      </div>
      <div className={cn("mt-5 sm:pl-14", !wide && "max-w-2xl")}>{children}</div>
    </li>
  );
}
