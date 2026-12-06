import { useRef, useState } from "react";
import type { Announcement } from "~/lib/supabase/database.types";
import { ConfirmDialog } from "../confirm-dialog";
import { LoadFailed } from "../load-failed";
import { upsertRow } from "../rows";
import { usePendingFocus } from "../use-pending-focus";
import { useRows } from "../use-rows";
import { AnnouncementForm } from "./announcement-form";
import {
  announcementToForm,
  emptyAnnouncementForm,
  formToAnnouncement,
  type AnnouncementFormData,
  type AnnouncementFormInput,
} from "./announcement-form-schema";
import { AnnouncementList } from "./announcement-list";
import { deleteAnnouncement, listAnnouncements, saveAnnouncement } from "./api";
import { announcementStatus } from "./status";

type View =
  { kind: "list" } | { kind: "form"; title: string; values: AnnouncementFormInput; id?: string };

/** What to tell staff after a save, depending on whether visitors can see it. */
function savedMessage(saved: Announcement): string {
  const status = announcementStatus(saved);
  if (status === "live") return `Saved “${saved.title}”. It's on the home page now.`;
  if (status === "draft") return `Saved “${saved.title}” as a draft — not on the website yet.`;
  return `Saved “${saved.title}”. Its end date has passed, so it isn't on the website.`;
}

/**
 * The Announcements tab (admins and coordinators): short notices for the home page.
 * It ignores the `session` prop the tabs pass: every staff member may do everything here.
 */
export function AnnouncementsAdmin() {
  const {
    rows: announcements,
    setRows: setAnnouncements,
    loadError,
    reload,
  } = useRows(listAnnouncements, "Could not load announcements.");
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<Announcement | null>(null);

  // Each switch moves focus to the new view's heading, for keyboard and screen-reader users.
  const viewRef = useRef<HTMLDivElement>(null);
  const focusLater = usePendingFocus();
  const show = (next: View, message = "") => {
    setNotice(message);
    setView(next);
    focusLater(() => viewRef.current?.querySelector("h2"));
  };
  const showList = (message = "") => show({ kind: "list" }, message);

  const save = async (data: AnnouncementFormData, id?: string) => {
    const saved = await saveAnnouncement(formToAnnouncement(data), id);
    setAnnouncements((rows) => upsertRow(rows ?? [], saved));
    showList(savedMessage(saved));
  };

  const remove = async (a: Announcement) => {
    await deleteAnnouncement(a.id);
    setAnnouncements((rows) => (rows ?? []).filter((r) => r.id !== a.id));
    setNotice(`Deleted “${a.title}”.`);
  };

  return (
    <div className="space-y-6">
      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>

      <div ref={viewRef}>
        {view.kind === "form" ? (
          <AnnouncementForm
            title={view.title}
            initialValues={view.values}
            onSave={(data) => save(data, view.id)}
            onCancel={() => showList()}
          />
        ) : loadError ? (
          <LoadFailed message={loadError} onRetry={() => void reload()} />
        ) : announcements === null ? (
          <p className="text-ink-soft">Loading announcements…</p>
        ) : (
          <AnnouncementList
            announcements={announcements}
            onNew={() =>
              show({ kind: "form", title: "New announcement", values: emptyAnnouncementForm() })
            }
            onEdit={(a) =>
              show({
                kind: "form",
                title: "Edit announcement",
                values: announcementToForm(a),
                id: a.id,
              })
            }
            onDelete={setToDelete}
          />
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this announcement?"
        description={
          <>
            <strong>{toDelete?.title}</strong> will be removed from the website and from this list.
            This can't be undone.
          </>
        }
        confirmLabel="Delete announcement"
        onConfirm={() => remove(toDelete!)}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
