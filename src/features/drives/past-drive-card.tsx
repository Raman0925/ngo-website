import { MapPin } from "lucide-react";
import { Badge } from "~/components/ui/primitives";
import { formatDate, formatNumber } from "~/lib/format";
import type { Drive } from "~/lib/supabase/database.types";
import { cardClass } from "./drive-card";
import { ACTIVITY_LABELS } from "./shared";

/** A completed drive and what it achieved. */
export function PastDriveCard({ drive }: { drive: Drive }) {
  const results = [
    drive.attended_count !== null && { value: drive.attended_count, label: "volunteers joined" },
    drive.saplings_planted !== null && { value: drive.saplings_planted, label: "saplings planted" },
  ].filter((r) => r !== false);

  return (
    <article className={cardClass}>
      <div>
        <Badge tone="neutral">{ACTIVITY_LABELS[drive.activity]}</Badge>
      </div>
      <h3 className="mt-3 text-lg font-semibold">{drive.title}</h3>
      <p className="text-ink-soft mt-1 flex flex-wrap items-center gap-x-2 text-sm">
        <time dateTime={drive.starts_at}>{formatDate(drive.starts_at)}</time>
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin aria-hidden className="size-4" />
          {drive.place}
        </span>
      </p>
      {results.length > 0 && (
        <dl className="mt-4 flex flex-wrap gap-6">
          {results.map((r) => (
            // Label first for screen readers; the number is shown on top.
            <div key={r.label} className="flex flex-col-reverse">
              <dt className="text-ink-soft text-sm">{r.label}</dt>
              <dd className="font-display text-brand text-3xl font-semibold">
                {formatNumber(r.value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {drive.result_summary && <p className="text-ink-soft mt-4">{drive.result_summary}</p>}
    </article>
  );
}
