import type { User } from "@supabase/supabase-js";
import { Backpack, Calendar, Flag, MapPin, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ExternalLink } from "~/components/shared/misc";
import { Badge } from "~/components/ui/primitives";
import type { Drive } from "~/lib/supabase/database.types";
import { driveMapsUrl, registrationState, spotsLeft, spotsLeftLabel } from "./helpers";
import { RegisterDialog } from "./register-dialog";
import { ACTIVITY_LABELS, formatDriveWhen } from "./shared";

export const cardClass =
  "flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-soft";

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="relative pl-8">
      <dt className="font-semibold">
        <Icon aria-hidden className="text-accent absolute top-0.5 left-0 size-5" />
        {label}
      </dt>
      <dd className="text-ink-soft">{children}</dd>
    </div>
  );
}

const closedMessages = {
  cancelled:
    "This drive has been cancelled. Join the WhatsApp Community to hear about the next one.",
  started: "This drive is happening now — registration has closed.",
  full: "This drive is full. Please pick another one.",
};

interface DriveCardProps {
  drive: Drive;
  /** People already registered. */
  taken: number;
  user: User | null;
  onRegistered?: (driveId: string, people: number) => void;
}

/** An upcoming drive with its details and a Register button. */
export function DriveCard({ drive, taken, user, onRegistered }: DriveCardProps) {
  const left = spotsLeft(drive.capacity, taken);
  const state = registrationState(drive, left);
  // Keep the dialog (and its success view) even if this registration took the last spot.
  const [registeredHere, setRegisteredHere] = useState(false);
  const handleRegistered = (driveId: string, people: number) => {
    setRegisteredHere(true);
    onRegistered?.(driveId, people);
  };

  return (
    <article className={cardClass} aria-labelledby={`drive-${drive.id}`}>
      <div className="flex flex-wrap gap-2">
        <Badge>{ACTIVITY_LABELS[drive.activity]}</Badge>
        {state === "cancelled" && <Badge tone="accent">Cancelled</Badge>}
        {left !== null && state !== "cancelled" && (
          <Badge tone="neutral">{spotsLeftLabel(left)}</Badge>
        )}
      </div>
      <h3 id={`drive-${drive.id}`} className="mt-3 text-xl font-semibold">
        {drive.title}
      </h3>

      <dl className="mt-4 space-y-3 text-sm">
        <Detail icon={Calendar} label="When">
          <time dateTime={drive.starts_at}>{formatDriveWhen(drive.starts_at, drive.ends_at)}</time>
        </Detail>
        <Detail icon={MapPin} label="Where">
          {drive.place}
          {drive.address && <span className="block">{drive.address}</span>}
          <ExternalLink
            href={driveMapsUrl(drive)}
            className="text-brand mt-1 block w-fit font-semibold underline"
          >
            Open in Google Maps
          </ExternalLink>
        </Detail>
        {drive.meeting_point && (
          <Detail icon={Flag} label="Meeting point">
            {drive.meeting_point}
          </Detail>
        )}
        {drive.what_to_bring && (
          <Detail icon={Backpack} label="What to bring">
            {drive.what_to_bring}
          </Detail>
        )}
      </dl>

      {drive.description && <p className="text-ink-soft mt-4">{drive.description}</p>}

      <div className="mt-auto pt-6">
        {state !== "open" && !registeredHere ? (
          <p className="bg-muted text-ink-soft rounded-xl p-3 text-sm font-medium">
            {closedMessages[state]}
          </p>
        ) : (
          <RegisterDialog
            drive={drive}
            spotsLeft={left}
            user={user}
            onRegistered={handleRegistered}
          />
        )}
      </div>
    </article>
  );
}
