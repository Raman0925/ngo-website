import { Copy, Pencil, Plus, Trash2, Users } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { ACTIVITY_LABELS, formatDriveWhen, STATUS_LABELS } from "~/features/drives/shared";
import type { Drive, DriveStatus } from "~/lib/supabase/database.types";
import { groupDrives, TAB_LABELS, tabFor, type DriveTab } from "./drive-groups";

export interface DriveActions {
  onNew: () => void;
  onEdit: (drive: Drive) => void;
  onDuplicate: (drive: Drive) => void;
  onRegistrations: (drive: Drive) => void;
  /** Only passed for admins. */
  onDelete?: (drive: Drive) => void;
}

interface DriveListProps extends DriveActions {
  drives: Drive[];
  /** People registered per drive id. */
  counts: Record<string, number>;
  tab: DriveTab;
  onTabChange: (tab: DriveTab) => void;
}

const EMPTY_TEXT: Record<DriveTab, string> = {
  upcoming: "No upcoming drives. Create one, or publish a draft.",
  drafts: "No drafts.",
  past: "No past drives yet.",
};

/** All drives in Upcoming / Drafts / Past tabs. */
export function DriveList({ drives, counts, tab, onTabChange, ...actions }: DriveListProps) {
  const groups = groupDrives(drives);
  const tabs = Object.keys(TAB_LABELS) as DriveTab[];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
          Drives
        </h2>
        <Button variant="primary" size="sm" onClick={actions.onNew}>
          <Plus aria-hidden />
          New drive
        </Button>
      </div>
      <Tabs value={tab} onValueChange={(value) => onTabChange(value as DriveTab)}>
        <TabsList aria-label="Drives by status">
          {tabs.map((t) => (
            <TabsTrigger key={t} value={t} className="px-4">
              {TAB_LABELS[t]} ({groups[t].length})
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t} value={t} className="mt-5 outline-none">
            {groups[t].length === 0 ? (
              <p className="text-ink-soft">{EMPTY_TEXT[t]}</p>
            ) : (
              <ul className="space-y-3">
                {groups[t].map((drive) => (
                  <DriveRow
                    key={drive.id}
                    drive={drive}
                    people={counts[drive.id] ?? 0}
                    {...actions}
                  />
                ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

const STATUS_TONE: Record<DriveStatus, "brand" | "accent" | "neutral"> = {
  draft: "neutral",
  published: "brand",
  cancelled: "accent",
  completed: "neutral",
};

interface DriveRowProps extends DriveActions {
  drive: Drive;
  people: number;
}

function DriveRow({
  drive,
  people,
  onEdit,
  onDuplicate,
  onRegistrations,
  onDelete,
}: DriveRowProps) {
  const hidden = <span className="sr-only"> {drive.title}</span>;
  return (
    <li className="border-line bg-surface shadow-soft rounded-2xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={STATUS_TONE[drive.status]}>{STATUS_LABELS[drive.status]}</Badge>
        <span className="text-ink-soft text-xs font-semibold">
          {ACTIVITY_LABELS[drive.activity]}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold">{drive.title}</h3>
      <p className="text-ink-soft mt-1 text-sm">
        {formatDriveWhen(drive.starts_at, drive.ends_at)} · {drive.place}
      </p>
      <p className="text-brand mt-1 text-sm font-semibold">
        {people} {people === 1 ? "person" : "people"} registered
        {drive.capacity !== null && ` of ${drive.capacity}`}
      </p>
      {drive.status === "published" && tabFor(drive) === "past" && (
        <p className="text-accent-dark mt-2 text-sm font-medium">
          Add results and mark Completed to show it on the website.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => onRegistrations(drive)}>
          <Users aria-hidden />
          Registrations{hidden}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onEdit(drive)}>
          <Pencil aria-hidden />
          Edit{hidden}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDuplicate(drive)}>
          <Copy aria-hidden />
          Duplicate{hidden}
        </Button>
        {onDelete && (
          <Button variant="ghost" size="sm" className="text-danger" onClick={() => onDelete(drive)}>
            <Trash2 aria-hidden />
            Delete{hidden}
          </Button>
        )}
      </div>
    </li>
  );
}
