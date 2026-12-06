import type { User } from "@supabase/supabase-js";
import { RefreshCw } from "lucide-react";
import { EmptyState } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/primitives";
import type { Drive } from "~/lib/supabase/database.types";
import { DriveCard } from "./drive-card";
import { PastDriveCard } from "./past-drive-card";
import type { DrivesState } from "./use-drives";
import { WhatsAppCommunityButton } from "./whatsapp-community";

const grid = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

function LoadingDrives() {
  return (
    <div role="status">
      <span className="sr-only">Loading drives…</span>
      <div className={grid}>
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-72" />
        ))}
      </div>
    </div>
  );
}

/** Friendly message with the WhatsApp Community link (empty list, no backend, errors). */
function DrivesMessage({
  title,
  text,
  onRetry,
  showCommunityLink,
}: {
  title: string;
  text: string;
  onRetry?: () => void;
  showCommunityLink: boolean;
}) {
  return (
    <EmptyState title={title}>
      <p>{text}</p>
      {(showCommunityLink || onRetry) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {showCommunityLink && <WhatsAppCommunityButton />}
          {onRetry && (
            <Button type="button" variant="secondary" size="lg" onClick={onRetry}>
              <RefreshCw aria-hidden /> Try again
            </Button>
          )}
        </div>
      )}
    </EmptyState>
  );
}

interface UpcomingDrivesProps {
  state: DrivesState;
  user: User | null;
  onRegistered?: (driveId: string, people: number) => void;
  onRetry: () => void;
  showCommunityLink?: boolean;
}

export function UpcomingDrives({
  state,
  user,
  onRegistered,
  onRetry,
  showCommunityLink = true,
}: UpcomingDrivesProps) {
  switch (state.status) {
    case "loading":
      return <LoadingDrives />;
    case "unavailable":
      return (
        <DrivesMessage
          showCommunityLink={showCommunityLink}
          title="Drive schedule coming soon"
          text="Join the WhatsApp Community to hear about the next drive first."
        />
      );
    case "error":
      return (
        <DrivesMessage
          showCommunityLink={showCommunityLink}
          title="We couldn't load the drives"
          text="Please check your connection and try again, or ask us on WhatsApp."
          onRetry={onRetry}
        />
      );
    case "ready":
      if (state.upcoming.length === 0)
        return (
          <DrivesMessage
            showCommunityLink={showCommunityLink}
            title="No drives scheduled yet"
            text="Join the WhatsApp Community to hear first when the next one is announced."
          />
        );
      return (
        <ul className={grid}>
          {state.upcoming.map((drive) => (
            <li key={drive.id}>
              <DriveCard
                drive={drive}
                taken={state.taken[drive.id] ?? 0}
                user={user}
                onRegistered={onRegistered}
              />
            </li>
          ))}
        </ul>
      );
  }
}

export function PastDrives({ drives }: { drives: Drive[] }) {
  return (
    <ul className={grid}>
      {drives.map((drive) => (
        <li key={drive.id}>
          <PastDriveCard drive={drive} />
        </li>
      ))}
    </ul>
  );
}
