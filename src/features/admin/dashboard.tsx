import { useCallback, useEffect, useRef, useState } from "react";
import type { Drive } from "~/lib/supabase/database.types";
import type { StaffSession } from "./access-gate";
import { spotsTaken } from "~/features/drives/api";
import { deleteDrive, listAllDrives, saveDrive } from "./api";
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
import { LoadFailed } from "./load-failed";
import { RegistrationsPanel } from "./registrations-panel";
import { upsertRow } from "./rows";
import { usePendingFocus } from "./use-pending-focus";

/** What the dashboard is showing: the list, the drive form, or one drive's registrations. */
type View =
  | { kind: "list" }
  | { kind: "form"; title: string; values: DriveFormInput; driveId?: string }
  | { kind: "registrations"; drive: Drive };

/** The Drives tab: list, create and edit drives, and see who registered. */
export function Dashboard({ session }: { session: StaffSession }) {
  const [drives, setDrives] = useState<Drive[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<DriveTab>("upcoming");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<Drive | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const rows = await listAllDrives();
      setDrives(rows);
      // Counts are a nice extra: if they fail to load, still show the drives.
      setCounts(await spotsTaken(rows.map((d) => d.id)).catch(() => ({})));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load drives.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** People ticked as attended per drive, remembered from the registrations view. */
  const attendedByDrive = useRef<Record<string, number>>({});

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
    const attended = attendedByDrive.current[drive.id] ?? 0;
    if (values.attendedCount === "" && attended > 0) values.attendedCount = String(attended);
    openForm("Edit drive", values, drive.id);
  };

  const save = async (data: DriveFormData, driveId?: string) => {
    const saved = await saveDrive(formToDrive(data), driveId);
    setDrives((rows) => upsertRow(rows ?? [], saved));
    setTab(tabFor(saved));
    showList(
      saved.status === "draft"
        ? "Saved as draft — not on the website yet."
        : `Saved “${saved.title}”.`,
    );
  };

  const remove = async (drive: Drive) => {
    await deleteDrive(drive.id);
    setDrives((rows) => (rows ?? []).filter((d) => d.id !== drive.id));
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
          <RegistrationsPanel
            drive={view.drive}
            onBack={() => showList()}
            onAttendedTotal={(people) => {
              attendedByDrive.current[view.drive.id] = people;
            }}
          />
        ) : loadError ? (
          <LoadFailed message={loadError} onRetry={() => void load()} />
        ) : drives === null ? (
          <p className="text-ink-soft">Loading drives…</p>
        ) : (
          <DriveList
            drives={drives}
            counts={counts}
            tab={tab}
            onTabChange={setTab}
            onNew={() => openForm("New drive", emptyDriveForm())}
            onEdit={editDrive}
            onDuplicate={(drive) => openForm("New drive (copy)", duplicateDriveForm(drive))}
            onRegistrations={(drive) => show({ kind: "registrations", drive })}
            onDelete={session.role === "admin" ? setToDelete : undefined}
          />
        )}
      </div>

      <ConfirmDelete drive={toDelete} onConfirm={remove} onClose={() => setToDelete(null)} />
    </div>
  );
}
