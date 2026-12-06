import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import type { JobRow } from "~/lib/supabase/database.types";

interface JobListProps {
  jobs: JobRow[];
  onNew: () => void;
  onEdit: (job: JobRow) => void;
  onDelete: (job: JobRow) => void;
}

/** Every job, published and draft, with Edit and Delete. */
export function JobList({ jobs, onNew, onEdit, onDelete }: JobListProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
          Jobs
        </h2>
        <Button variant="primary" size="sm" className="h-10" onClick={onNew}>
          <Plus aria-hidden />
          New job
        </Button>
      </div>
      <p className="text-ink-soft text-sm">
        Published jobs appear on the Careers page. Until at least one is published, the page keeps
        showing its original list of roles.
      </p>
      {jobs.length === 0 ? (
        <p className="text-ink-soft">No jobs yet. Add one with “New job”.</p>
      ) : (
        <ul className="space-y-3">
          {jobs.map((job) => (
            <JobItem key={job.id} job={job} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </div>
  );
}

interface JobItemProps {
  job: JobRow;
  onEdit: (job: JobRow) => void;
  onDelete: (job: JobRow) => void;
}

function JobItem({ job, onEdit, onDelete }: JobItemProps) {
  const hidden = <span className="sr-only"> {job.title}</span>;
  return (
    <li className="border-line bg-surface shadow-soft rounded-2xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={job.published ? "brand" : "neutral"}>
          {job.published ? "Published" : "Draft"}
        </Badge>
        <span className="text-ink-soft text-xs font-semibold">{job.type}</span>
      </div>
      <h3 className="mt-2 text-lg font-semibold">{job.title}</h3>
      <p className="text-ink-soft mt-1 flex items-center gap-1 text-sm">
        <MapPin aria-hidden className="size-3.5" />
        {job.location}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" className="h-10" onClick={() => onEdit(job)}>
          <Pencil aria-hidden />
          Edit{hidden}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-danger h-10"
          onClick={() => onDelete(job)}
        >
          <Trash2 aria-hidden />
          Delete{hidden}
        </Button>
      </div>
    </li>
  );
}
