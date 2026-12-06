import { CalendarPlus, CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ExternalLink } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { downloadIcs } from "~/lib/ics";
import { ROUTES } from "~/lib/routes";
import type { Drive } from "~/lib/supabase/database.types";
import { googleCalendarUrl, toIcsEvent } from "./calendar";
import { WhatsAppCommunityButton } from "./whatsapp-community";

interface RegistrationSuccessProps {
  drive: Drive;
  partySize: number;
  signedIn: boolean;
}

/** Shown after a successful registration. Takes focus so screen readers announce it. */
export function RegistrationSuccess({ drive, partySize, signedIn }: RegistrationSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="text-center" aria-live="polite">
      <CheckCircle2 aria-hidden className="text-success mx-auto size-14" />
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-semibold focus:outline-none">
        You&apos;re registered!
      </h3>
      {/* The dialog title and description above already say which drive, when and where. */}
      <p className="text-ink-soft mt-2">
        {partySize === 1 ? "We've saved your spot." : `We've saved ${partySize} spots.`}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <WhatsAppCommunityButton className="w-full" />
        <p className="text-ink-soft text-sm">
          Drive updates and last-minute changes are shared in the Community.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="secondary" className="flex-1">
            <ExternalLink href={googleCalendarUrl(drive)}>
              <CalendarPlus aria-hidden /> Google Calendar
            </ExternalLink>
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="flex-1"
            onClick={() => downloadIcs(toIcsEvent(drive))}
          >
            <CalendarPlus aria-hidden /> Add to calendar (.ics)
          </Button>
        </div>
      </div>

      {!signedIn && (
        <p className="mt-6 text-sm">
          <Link to={ROUTES.account} className="text-brand font-semibold underline">
            Sign in next time to keep track of your drives
          </Link>
        </p>
      )}
    </div>
  );
}
