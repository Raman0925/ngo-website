import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import type { Drive } from "~/lib/supabase/database.types";
import type { StaffSession } from "./access-gate";
import { spotsTakenQuery } from "~/features/drives/queries";
import { ConfirmDelete } from "./confirm-delete";
import { tabFor, type DriveTab } from "./drive-groups";
import { DriveForm } from "./drive-form";
import {
  driveToForm,
  duplicateDriveForm,
  emptyDriveForm,
  formToDrive,
  type DriveFormData,
  type DriveFormInput,
} from "./drive-form-schema";
import { DriveList } from "./drive-list";
import { adminDrivesQuery, registrationsQuery, useDeleteDrive, useSaveDrive } from "./queries";
import { QueryView } from "./query-view";
import { registrationTotals } from "./registrations";
import { RegistrationsPanel } from "./registrations-panel";
import { usePendingFocus } from "./use-pending-focus";

/** What the dashboard is showing: the list, the drive form, or one drive's registrations. */
type View =
  | { kind: "list" }
  | { kind: "form"; title: string; values: DriveFormInput; driveId?: string }
  | { kind: "registrations"; drive: Drive };

const NO_COUNTS: Record<string, number> = {};

/** The Drives tab: list, create and edit drives, and see who registered. */
export function Dashboard({ session }: { session: StaffSession }) {
  const queryClient = useQueryClient();
  const drives = useQuery(adminDrivesQuery);
  const driveIds = drives.data?.map((d) => d.id) ?? [];
  // Counts are a nice extra: if they fail to load, the drives still show.
  const counts = useQuery({ ...spotsTakenQuery(driveIds), enabled: drives.isSuccess });
  const saveDrive = useSaveDrive();
  const deleteDrive = useDeleteDrive();
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<DriveTab>("upcoming");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<Drive | null>(null);

  // Each switch moves focus to the new view's heading, for keyboard and screen-reader users.
  const viewRef = useRef<HTMLDivElement>(null);
  const focusLater = usePendingFocus();
  const show = (next: View, message = "") => {
    setNotice(message);
    setView(next);
    focusLater(() => viewRef.current?.querySelector("h2"));
  };
  const showList = (message = "") => show({ kind: "list" }, message);
  const openForm = (title: string, values: DriveFormInput, driveId?: string) =>
    show({ kind: "form", title, values, driveId });

  const editDrive = (drive: Drive) => {
    const values = driveToForm(drive);
    // Prefill results from attendance ticked in the registrations view, if it was opened.
    const registrations = queryClient.getQueryData(registrationsQuery(drive.id).queryKey);
    const attended = registrations ? registrationTotals(registrations).attended : 0;
    if (values.attendedCount === "" && attended > 0) values.attendedCount = String(attended);
    openForm("Edit drive", values, drive.id);
  };

  const save = async (data: DriveFormData, driveId?: string) => {
    const saved = await saveDrive.mutateAsync({ values: formToDrive(data), id: driveId });
    setTab(tabFor(saved));
    showList(
      saved.status === "draft"
        ? "Saved as draft — not on the website yet."
        : `Saved “${saved.title}”.`,
    );
  };

  const remove = async (drive: Drive) => {
    await deleteDrive.mutateAsync(drive.id);
    setNotice(`Deleted “${drive.title}”.`);
  };

  return (
    <div className="space-y-6">
      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>

      <div ref={viewRef}>
        {view.kind === "form" ? (
          <DriveForm
            title={view.title}
            initialValues={view.values}
            showResults={view.driveId !== undefined}
            onSave={(data) => save(data, view.driveId)}
            onCancel={() => showList()}
          />
        ) : view.kind === "registrations" ? (
          <RegistrationsPanel drive={view.drive} onBack={() => showList()} />
        ) : (
          <QueryView query={drives} loadingText="Loading drives…">
            {(rows) => (
              <DriveList
                drives={rows}
                counts={counts.data ?? NO_COUNTS}
                tab={tab}
                onTabChange={setTab}
                onNew={() => openForm("New drive", emptyDriveForm())}
                onEdit={editDrive}
                onDuplicate={(drive) => openForm("New drive (copy)", duplicateDriveForm(drive))}
                onRegistrations={(drive) => show({ kind: "registrations", drive })}
                onDelete={session.role === "admin" ? setToDelete : undefined}
              />
            )}
          </QueryView>
        )}
      </div>

      <ConfirmDelete drive={toDelete} onConfirm={remove} onClose={() => setToDelete(null)} />
    </div>
  );
}
