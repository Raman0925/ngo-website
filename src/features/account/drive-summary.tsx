import { MapPin } from "lucide-react";
import { formatDriveWhen } from "~/features/drives/shared";
import type { MyRegistration } from "./api";

/** Title, time and place of a registration's drive. */
export function DriveSummary({ registration }: { registration: MyRegistration }) {
  const { drive, party_size } = registration;
  if (!drive) return <p className="font-semibold">A drive that is no longer listed</p>;
  return (
    <div>
      <p className="font-semibold">{drive.title}</p>
      <p className="text-ink-soft text-sm">
        <time dateTime={drive.starts_at}>{formatDriveWhen(drive.starts_at, drive.ends_at)}</time>
      </p>
      <p className="text-ink-soft flex items-center gap-1 text-sm">
        <MapPin aria-hidden className="size-4" /> {drive.place}
        {party_size > 1 && <span> · {party_size} people</span>}
      </p>
      {drive.status === "cancelled" && (
        <p className="text-danger mt-1 text-sm font-semibold">This drive has been cancelled.</p>
      )}
    </div>
  );
}
