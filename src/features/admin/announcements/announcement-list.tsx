import { Link2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import type { Announcement } from "~/lib/supabase/database.types";
import { formatIndiaDate } from "../time";
import { announcementStatus, STATUS_LABELS, type AnnouncementStatus } from "./status";

interface AnnouncementListProps {
  announcements: Announcement[];
  onNew: () => void;
  onEdit: (a: Announcement) => void;
  onDelete: (a: Announcement) => void;
}

const STATUS_TONE: Record<AnnouncementStatus, "brand" | "accent" | "neutral"> = {
  live: "brand",
  draft: "neutral",
  ended: "accent",
};

/** All announcements, newest first, each with its status. */
export function AnnouncementList({ announcements, onNew, ...actions }: AnnouncementListProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
            Announcements
          </h2>
          <p className="text-ink-soft mt-1 text-sm">
            Live announcements show near the top of the home page (the newest 3).
          </p>
        </div>
        <Button variant="primary" size="sm" className="h-10" onClick={onNew}>
          <Plus aria-hidden />
          New announcement
        </Button>
      </div>
      {announcements.length === 0 ? (
        <p className="text-ink-soft">No announcements yet.</p>
      ) : (
        <ul className="space-y-3">
          {announcements.map((a) => (
            <AnnouncementRow key={a.id} announcement={a} {...actions} />
          ))}
        </ul>
      )}
    </div>
  );
}

interface AnnouncementRowProps {
  announcement: Announcement;
  onEdit: (a: Announcement) => void;
  onDelete: (a: Announcement) => void;
}

function AnnouncementRow({ announcement: a, onEdit, onDelete }: AnnouncementRowProps) {
  const status = announcementStatus(a);
  const hidden = <span className="sr-only"> {a.title}</span>;
  return (
    <li className="border-line bg-surface shadow-soft rounded-2xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>
        {a.ends_at && (
          <span className="text-ink-soft text-xs font-semibold">
            {status === "ended" ? "Ended on" : "Shows until"} {formatIndiaDate(a.ends_at)}
          </span>
        )}
      </div>
      <h3 className="mt-2 text-lg font-semibold">{a.title}</h3>
      <p className="text-ink-soft mt-1 line-clamp-3 text-sm whitespace-pre-line">{a.message}</p>
      {a.link_url && (
        <p className="text-brand mt-2 flex items-center gap-1.5 text-sm font-medium break-all">
          <Link2 aria-hidden className="size-4 shrink-0" />
          {a.link_label} → {a.link_url}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" className="h-10" onClick={() => onEdit(a)}>
          <Pencil aria-hidden />
          Edit{hidden}
        </Button>
        <Button variant="ghost" size="sm" className="text-danger h-10" onClick={() => onDelete(a)}>
          <Trash2 aria-hidden />
          Delete{hidden}
        </Button>
      </div>
    </li>
  );
}
