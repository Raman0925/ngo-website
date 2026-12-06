import { ArrowDownUp, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/primitives";
import type { StaffMember, StaffRole } from "~/lib/supabase/database.types";
import type { StaffSession } from "../access-gate";
import { ConfirmDialog } from "../confirm-dialog";
import { AddStaffForm } from "./add-staff-form";
import type { AddStaffData } from "./add-staff-schema";
import { addStaff, listStaff, removeStaff, ROLE_LABELS } from "./api";

const sameEmail = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const otherRole = (role: StaffRole): StaffRole => (role === "admin" ? "coordinator" : "admin");

/** The Staff tab (admins only): who can open /admin, and with which role. */
export function StaffAdmin({ session }: { session: StaffSession }) {
  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [rowError, setRowError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toRemove, setToRemove] = useState<StaffMember | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setStaff(await listStaff());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load staff.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async ({ email, role }: AddStaffData) => {
    setNotice("");
    setRowError("");
    const existing = staff?.some((s) => sameEmail(s.email, email));
    await addStaff(email, role);
    setNotice(
      existing
        ? `Changed ${email} to ${ROLE_LABELS[role]}.`
        : `Added ${email} as ${ROLE_LABELS[role]}.`,
    );
    // The database only returns the new id, so reload to show the row with its email.
    // If that fails the person was still added; they appear on the next visit.
    setStaff(await listStaff().catch(() => staff));
  };

  const changeRole = async (member: StaffMember, role: StaffRole) => {
    setNotice("");
    setRowError("");
    setBusyId(member.user_id);
    try {
      await addStaff(member.email, role);
      setStaff((rows) =>
        (rows ?? []).map((s) => (s.user_id === member.user_id ? { ...s, role } : s)),
      );
      setNotice(`Changed ${member.email} to ${ROLE_LABELS[role]}.`);
    } catch (error) {
      setRowError(error instanceof Error ? error.message : "Could not change the role.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (member: StaffMember) => {
    await removeStaff(member.user_id);
    setStaff((rows) => (rows ?? []).filter((s) => s.user_id !== member.user_id));
    setNotice(`Removed ${member.email} from staff.`);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
          Staff
        </h2>
        <p className="text-ink-soft max-w-2xl">
          Admins and coordinators can manage drives, announcements, jobs, team and gallery. Only
          admins can add or remove staff.
        </p>
      </div>

      <p role="status" className="text-success min-h-5 text-sm font-semibold">
        {notice}
      </p>
      {rowError && (
        <p role="alert" className="text-danger text-sm font-medium">
          {rowError}
        </p>
      )}

      {loadError ? (
        <div role="alert" className="space-y-3">
          <p className="text-danger font-medium">{loadError}</p>
          <Button variant="secondary" size="sm" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      ) : staff === null ? (
        <p className="text-ink-soft">Loading staff…</p>
      ) : staff.length === 0 ? (
        <p className="text-ink-soft">No staff yet.</p>
      ) : (
        <ul className="space-y-3" aria-label="Staff members">
          {staff.map((member) => (
            <StaffRow
              key={member.user_id}
              member={member}
              isYou={sameEmail(member.email, session.email)}
              busy={busyId === member.user_id}
              onChangeRole={() => void changeRole(member, otherRole(member.role))}
              onRemove={() => setToRemove(member)}
            />
          ))}
        </ul>
      )}

      <AddStaffForm onAdd={add} />

      <ConfirmDialog
        open={toRemove !== null}
        title="Remove from staff?"
        description={
          <>
            <strong>{toRemove?.email}</strong> will no longer be able to open the staff area. Their
            account stays, and you can add them again later.
          </>
        }
        confirmLabel="Remove from staff"
        onConfirm={() => remove(toRemove!)}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
}

interface StaffRowProps {
  member: StaffMember;
  /** Your own row: no controls, the database refuses changes to yourself anyway. */
  isYou: boolean;
  busy: boolean;
  onChangeRole: () => void;
  onRemove: () => void;
}

function StaffRow({ member, isYou, busy, onChangeRole, onRemove }: StaffRowProps) {
  const hidden = <span className="sr-only"> {member.email}</span>;
  return (
    <li className="border-line bg-surface shadow-soft flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
      <div className="min-w-0 space-y-1">
        <p className="font-semibold break-all">
          {member.email}
          {isYou && <span className="text-ink-soft font-normal"> (you)</span>}
        </p>
        <Badge tone={member.role === "admin" ? "accent" : "brand"}>
          {ROLE_LABELS[member.role]}
        </Badge>
      </div>
      {!isYou && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="h-10"
            disabled={busy}
            onClick={onChangeRole}
          >
            <ArrowDownUp aria-hidden />
            {busy ? "Saving…" : `Make ${ROLE_LABELS[otherRole(member.role)].toLowerCase()}`}
            {hidden}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger h-10"
            disabled={busy}
            onClick={onRemove}
          >
            <Trash2 aria-hidden />
            Remove{hidden}
          </Button>
        </div>
      )}
    </li>
  );
}
