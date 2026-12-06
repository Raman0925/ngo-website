import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import type { TeamMemberRow } from "~/lib/supabase/database.types";
import { deletePhoto } from "~/lib/supabase/media";
import { ConfirmDialog } from "../confirm-dialog";
import { usePendingFocus } from "../use-pending-focus";
import { deleteTeamMember, listTeamMembers, saveTeamMember } from "./api";
import { TeamForm } from "./team-form";
import {
  emptyTeamForm,
  formToMember,
  memberToForm,
  type TeamFormData,
  type TeamFormInput,
} from "./team-form-schema";
import { TeamList } from "./team-list";

/** What the tab is showing: the list or the person form. */
type View =
  { kind: "list" } | { kind: "form"; title: string; values: TeamFormInput; member?: TeamMemberRow };

/**
 * Old photos are removed only after the database no longer points at them, so a failed
 * save never leaves a person with a broken photo. Best effort: a leftover file is harmless.
 */
function forgetPhoto(path: string | null) {
  if (path) void deletePhoto(path).catch(() => undefined);
}

/** The Team tab: people shown on /about/team. Any staff member can add, edit and remove. */
export function TeamAdmin() {
  const [members, setMembers] = useState<TeamMemberRow[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View>({ kind: "list" });
  const [toDelete, setToDelete] = useState<TeamMemberRow | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setMembers(await listTeamMembers());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load the team.");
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

  const save = async (data: TeamFormData, photoPath: string | null, member?: TeamMemberRow) => {
    const saved = await saveTeamMember(formToMember(data, photoPath), member?.id);
    if (member?.photo_path && member.photo_path !== photoPath) forgetPhoto(member.photo_path);
    setMembers((rows) => [saved, ...(rows ?? []).filter((m) => m.id !== saved.id)]);
    showList(
      saved.published
        ? `Saved ${saved.name}.`
        : `Saved ${saved.name}. Hidden — not on the website.`,
    );
  };

  const remove = async (member: TeamMemberRow) => {
    await deleteTeamMember(member.id);
    forgetPhoto(member.photo_path);
    setMembers((rows) => (rows ?? []).filter((m) => m.id !== member.id));
    setNotice(`Deleted ${member.name}.`);
  };

  return (
    <div className="space-y-6">
      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>

      <div ref={viewRef}>
        {view.kind === "form" ? (
          <TeamForm
            title={view.title}
            initialValues={view.values}
            currentPhotoPath={view.member?.photo_path ?? null}
            onSave={(data, photoPath) => save(data, photoPath, view.member)}
            onCancel={() => showList()}
          />
        ) : loadError ? (
          <div role="alert" className="space-y-3">
            <p className="text-danger font-medium">{loadError}</p>
            <Button variant="secondary" size="sm" className="h-10" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        ) : members === null ? (
          <p className="text-ink-soft">Loading the team…</p>
        ) : (
          <TeamList
            members={members}
            onNew={() => show({ kind: "form", title: "Add a person", values: emptyTeamForm() })}
            onEdit={(member) =>
              show({ kind: "form", title: "Edit person", values: memberToForm(member), member })
            }
            onDelete={setToDelete}
          />
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this person?"
        description={
          <>{toDelete?.name} and their photo will be deleted for good. This can't be undone.</>
        }
        confirmLabel="Delete person"
        onConfirm={async () => {
          if (toDelete) await remove(toDelete);
        }}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
