import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import type { JobRow } from "~/lib/supabase/database.types";
import { ConfirmDialog } from "../confirm-dialog";
import { usePendingFocus } from "../use-pending-focus";
import { deleteJob, listAllJobs, saveJob } from "./api";
import { JobForm } from "./job-form";
import {
  emptyJobForm,
  formToJob,
  jobToForm,
  type JobFormData,
  type JobFormInput,
} from "./job-form-schema";
import { JobList } from "./job-list";

/** What the tab is showing: the list or the job form. */
type View =
  { kind: "list" } | { kind: "form"; title: string; values: JobFormInput; jobId?: string };

/** The Jobs tab: openings shown on /careers. Any staff member can add, edit and delete. */
export function JobsAdmin() {
  const [jobs, setJobs] = useState<JobRow[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<JobRow | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setJobs(await listAllJobs());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load jobs.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Each switch moves focus to the new view's heading, for keyboard and screen-reader users.
  const viewRef = useRef<HTMLDivElement>(null);
  const focusLater = usePendingFocus();
  const show = (next: View, message = "") => {
    setNotice(message);
    setView(next);
    focusLater(() => viewRef.current?.querySelector("h2"));
  };
  const showList = (message = "") => show({ kind: "list" }, message);

  const save = async (data: JobFormData, jobId?: string) => {
    const saved = await saveJob(formToJob(data), jobId);
    setJobs((rows) => [saved, ...(rows ?? []).filter((j) => j.id !== saved.id)]);
    showList(
      saved.published ? `Saved “${saved.title}”.` : "Saved as draft — not on the website yet.",
    );
  };

  const remove = async (job: JobRow) => {
    await deleteJob(job.id);
    setJobs((rows) => (rows ?? []).filter((j) => j.id !== job.id));
    setNotice(`Deleted “${job.title}”.`);
  };

  return (
    <div className="space-y-6">
      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>

      <div ref={viewRef}>
        {view.kind === "form" ? (
          <JobForm
            title={view.title}
            initialValues={view.values}
            onSave={(data) => save(data, view.jobId)}
            onCancel={() => showList()}
          />
        ) : loadError ? (
          <div role="alert" className="space-y-3">
            <p className="text-danger font-medium">{loadError}</p>
            <Button variant="secondary" size="sm" className="h-10" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        ) : jobs === null ? (
          <p className="text-ink-soft">Loading jobs…</p>
        ) : (
          <JobList
            jobs={jobs}
            onNew={() => show({ kind: "form", title: "New job", values: emptyJobForm() })}
            onEdit={(job) =>
              show({ kind: "form", title: "Edit job", values: jobToForm(job), jobId: job.id })
            }
            onDelete={setToDelete}
          />
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this job?"
        description={
          <>“{toDelete?.title}” will be removed from the website for good. This can't be undone.</>
        }
        confirmLabel="Delete job"
        onConfirm={async () => {
          if (toDelete) await remove(toDelete);
        }}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
