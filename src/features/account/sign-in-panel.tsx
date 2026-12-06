import { CalendarCheck, UserRoundCheck } from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { useGoogleSignIn } from "~/features/auth/use-google-sign-in";
import { ROUTES } from "~/lib/routes";

const benefits = [
  { Icon: UserRoundCheck, text: "Your name and number are filled in for you next time." },
  { Icon: CalendarCheck, text: "See the drives you've signed up for, and cancel if plans change." },
];

/** Signed-out view: why sign in, plus the Google button. Signing in is always optional. */
export function SignInPanel({ returnTo }: { returnTo: string }) {
  const { signIn, error } = useGoogleSignIn(returnTo);

  return (
    <div className="border-line shadow-lift mx-auto max-w-lg rounded-3xl border bg-white p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Sign in to keep track of your drives</h2>
      <ul className="mt-5 space-y-3">
        {benefits.map(({ Icon, text }) => (
          <li key={text} className="flex gap-3">
            <Icon aria-hidden className="text-accent mt-0.5 size-5 shrink-0" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <Button type="button" size="lg" className="mt-8 w-full" onClick={() => void signIn()}>
        Continue with Google
      </Button>
      {error && (
        <p role="alert" className="text-danger mt-3 text-sm font-medium">
          {error}
        </p>
      )}
      <p className="text-ink-soft mt-4 text-sm">
        You don&apos;t need an account to join a drive.{" "}
        <Link to={ROUTES.events} className="text-brand font-semibold underline">
          See upcoming drives
        </Link>
      </p>
    </div>
  );
}
