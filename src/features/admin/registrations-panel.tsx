import { ArrowLeft, Download, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/field";
import { Card } from "~/components/ui/primitives";
import { formatDriveWhen } from "~/features/drives/shared";
import type { Drive, Registration } from "~/lib/supabase/database.types";
import { listRegistrations, setAttended } from "./api";
import { downloadCsv, registrationsCsv, registrationsFileName } from "./csv";
import {
  formatPhone,
  matchesSearch,
  registrationTotals,
  telLink,
  whatsappLink,
} from "./registrations";
import { formatIndiaDateTime } from "./time";

interface RegistrationsPanelProps {
  drive: Drive;
  onBack: () => void;
  /** Told the number of people marked as attended, so "Edit" can prefill the results. */
  onAttendedTotal?: (people: number) => void;
}

const messageOf = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

/** Who signed up for one drive, with call/WhatsApp links and an attendance checklist. */
export function RegistrationsPanel({ drive, onBack, onAttendedTotal }: RegistrationsPanelProps) {
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  /** Registrations whose attendance is being saved; their checkbox waits until it's done. */
  const [savingIds, setSavingIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    listRegistrations(drive.id).then(
      (rows) => active && setRegistrations(rows),
      (error: unknown) => active && setMessage(messageOf(error, "Could not load registrations.")),
    );
    return () => {
      active = false;
    };
  }, [drive.id]);

  const totals = registrationTotals(registrations ?? []);

  useEffect(() => {
    if (registrations) onAttendedTotal?.(totals.attended);
  }, [registrations, totals.attended, onAttendedTotal]);

  const toggleAttended = async (registration: Registration, attended: boolean) => {
    const update = (value: boolean | null) =>
      setRegistrations(
        (rows) =>
          rows?.map((r) => (r.id === registration.id ? { ...r, attended: value } : r)) ?? null,
      );
    update(attended); // Show the tick straight away; undo it if saving fails.
    setSavingIds((ids) => [...ids, registration.id]);
    setMessage("");
    try {
      await setAttended(registration.id, attended);
      setMessage(`${registration.name} marked as ${attended ? "attended" : "not attended"}.`);
    } catch (error) {
      update(registration.attended);
      setMessage(messageOf(error, "Could not update attendance."));
    } finally {
      setSavingIds((ids) => ids.filter((id) => id !== registration.id));
    }
  };

  const shown = (registrations ?? []).filter((r) => matchesSearch(r, search));

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft aria-hidden />
        All drives
      </Button>
      <div>
        <h2 tabIndex={-1} className="text-(length:--text-h3) font-semibold outline-none">
          Registrations: {drive.title}
        </h2>
        <p className="text-ink-soft mt-1">
          {formatDriveWhen(drive.starts_at, drive.ends_at)} · {drive.place}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        <Total label="Registrations" value={totals.registrations} />
        <Total label="People" value={totals.people} />
        <Total label="Attended" value={totals.attended} />
      </dl>

      <Button
        variant="secondary"
        size="sm"
        disabled={!registrations?.length}
        onClick={() =>
          downloadCsv(registrationsFileName(drive), registrationsCsv(registrations ?? []))
        }
      >
        <Download aria-hidden />
        Download CSV
      </Button>

      <p aria-live="polite" className="text-ink-soft min-h-5 text-sm">
        {message}
      </p>

      {registrations === null ? (
        !message && <p className="text-ink-soft">Loading registrations…</p>
      ) : registrations.length === 0 ? (
        <p className="text-ink-soft">No one has registered yet.</p>
      ) : (
        <>
          <div className="max-w-sm">
            <label htmlFor="registration-search" className="text-sm font-semibold">
              Search name or phone
            </label>
            <Input
              id="registration-search"
              type="search"
              className="mt-1.5"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {shown.length === 0 ? (
            <p className="text-ink-soft">No one matches “{search.trim()}”.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {shown.map((r) => (
                <RegistrationCard
                  key={r.id}
                  registration={r}
                  saving={savingIds.includes(r.id)}
                  onToggle={toggleAttended}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-3 text-center sm:p-4">
      <dt className="text-ink-soft text-xs font-semibold sm:text-sm">{label}</dt>
      <dd className="font-display text-brand mt-1 text-2xl font-semibold">{value}</dd>
    </Card>
  );
}

interface RegistrationCardProps {
  registration: Registration;
  saving: boolean;
  onToggle: (registration: Registration, attended: boolean) => void;
}

function RegistrationCard({ registration: r, saving, onToggle }: RegistrationCardProps) {
  return (
    <li className="border-line bg-surface shadow-soft rounded-2xl border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{r.name}</p>
          <p className="text-ink-soft text-sm">
            {r.party_size === 1 ? "1 person" : `${r.party_size} people`}
            {r.area && ` · ${r.area}`}
          </p>
        </div>
        <label className="bg-muted flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold">
          <input
            type="checkbox"
            className="size-5 accent-[var(--color-brand)]"
            checked={r.attended === true}
            disabled={saving}
            onChange={(e) => onToggle(r, e.target.checked)}
          />
          Attended<span className="sr-only">: {r.name}</span>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button asChild variant="secondary" size="sm">
          <a href={telLink(r.phone)}>
            <Phone aria-hidden />
            {formatPhone(r.phone)}
          </a>
        </Button>
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="border-[#0e6e3a] text-[#0e6e3a] hover:bg-[#0e6e3a]"
        >
          <a href={whatsappLink(r.phone)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden />
            WhatsApp<span className="sr-only"> {r.name}</span>
          </a>
        </Button>
      </div>
      <p className="text-ink-soft mt-2 text-sm">Registered {formatIndiaDateTime(r.created_at)}</p>
    </li>
  );
}
