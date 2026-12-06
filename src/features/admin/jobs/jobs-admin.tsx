import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import type { JobRow } from "~/lib/supabase/database.types";
import { ConfirmDialog } from "../confirm-dialog";
import { QueryView } from "../query-view";
import { usePendingFocus } from "../use-pending-focus";
import { JobForm } from "./job-form";
import {
  emptyJobForm,
  formToJob,
  jobToForm,
  type JobFormData,
  type JobFormInput,
} from "./job-form-schema";
import { JobList } from "./job-list";
import { adminJobsQuery, useDeleteJob, useSaveJob } from "./queries";

/** What the tab is showing: the list or the job form. */
type View =
  { kind: "list" } | { kind: "form"; title: string; values: JobFormInput; jobId?: string };

/** The Jobs tab: openings shown on /careers. Any staff member can add, edit and delete. */
export function JobsAdmin() {
  const jobs = useQuery(adminJobsQuery);
  const saveJob = useSaveJob();
  const deleteJob = useDeleteJob();
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<JobRow | null>(null);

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
    const saved = await saveJob.mutateAsync({ values: formToJob(data), id: jobId });
    showList(
      saved.published ? `Saved “${saved.title}”.` : "Saved as draft — not on the website yet.",
    );
  };

  const remove = async (job: JobRow) => {
    await deleteJob.mutateAsync(job.id);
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
        ) : (
          <QueryView query={jobs} loadingText="Loading jobs…">
            {(rows) => (
              <JobList
                jobs={rows}
                onNew={() => show({ kind: "form", title: "New job", values: emptyJobForm() })}
                onEdit={(job) =>
                  show({ kind: "form", title: "Edit job", values: jobToForm(job), jobId: job.id })
                }
                onDelete={setToDelete}
              />
            )}
          </QueryView>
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
