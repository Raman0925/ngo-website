import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { EmptyState } from "~/components/shared/misc";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/primitives";
import { ROUTES } from "~/lib/routes";
import { splitByDate, type MyRegistration } from "./api";
import { DriveSummary } from "./drive-summary";
import { myRegistrationsQuery } from "./queries";
import { UpcomingItem } from "./upcoming-registration";

/** The signed-in volunteer's registrations: upcoming (cancellable) and past. */
export function MyDrives({ userId }: { userId: string }) {
  const query = useQuery(myRegistrationsQuery(userId));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const showCancelled = (cancelled: MyRegistration) => {
    setError("");
    setNotice(`Your registration for ${cancelled.drive?.title ?? "the drive"} was cancelled.`);
  };

  const showError = (message: string) => {
    setNotice("");
    setError(message);
  };

  return (
    <section aria-labelledby="my-drives" className="mt-12">
      <h2 id="my-drives" className="text-2xl font-semibold">
        My drives
      </h2>
      <p role="status" className="text-brand mt-2 text-sm font-medium">
        {notice}
      </p>
      <p role="alert" className="text-danger text-sm font-medium">
        {error}
      </p>
      <div className="mt-6">
        <MyDrivesBody
          registrations={query.data}
          failed={query.isError && !query.isFetching}
          onRetry={() => void query.refetch()}
          onCancelled={showCancelled}
          onError={showError}
        />
      </div>
    </section>
  );
}

interface MyDrivesBodyProps {
  /** Undefined while loading or after an error. */
  registrations: MyRegistration[] | undefined;
  failed: boolean;
  onRetry: () => void;
  onCancelled: (registration: MyRegistration) => void;
  onError: (message: string) => void;
}

function MyDrivesBody({ registrations, failed, onRetry, onCancelled, onError }: MyDrivesBodyProps) {
  if (failed)
    return (
      <EmptyState title="We couldn't load your drives">
        <Button type="button" variant="secondary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      </EmptyState>
    );

  if (!registrations)
    return (
      <div role="status">
        <span className="sr-only">Loading your drives…</span>
        <Skeleton className="h-24" />
      </div>
    );

  const { upcoming, past } = splitByDate(registrations);
  if (upcoming.length === 0 && past.length === 0)
    return (
      <EmptyState title="You haven't registered for a drive yet">
        <p>Drives you register for while signed in show up here.</p>
        <Button asChild className="mt-4">
          <Link to={ROUTES.events}>See upcoming drives</Link>
        </Button>
      </EmptyState>
    );

  return (
    <div className="space-y-10">
      <div>
        <h3 className="text-lg font-semibold">Coming up</h3>
        {upcoming.length === 0 ? (
          <p className="text-ink-soft mt-2">
            Nothing booked.{" "}
            <Link to={ROUTES.events} className="text-brand font-semibold underline">
              Find your next drive
            </Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {upcoming.map((r) => (
              <UpcomingItem
                key={r.id}
                registration={r}
                onCancelled={onCancelled}
                onError={onError}
              />
            ))}
          </ul>
        )}
      </div>
      {past.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold">Past drives</h3>
          <ul className="mt-3 space-y-3">
            {past.map((r) => (
              <li key={r.id} className="border-line rounded-2xl border bg-white/60 p-5">
                <DriveSummary registration={r} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
