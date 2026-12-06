import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "~/lib/supabase/client";
import type { Drive } from "~/lib/supabase/database.types";
import { listPastDrives, listUpcomingDrives, spotsTaken } from "./api";

export type DrivesState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "error" }
  | {
      status: "ready";
      upcoming: Drive[];
      past: Drive[];
      /** People registered per drive id. */
      taken: Record<string, number>;
    };

async function loadDrives(): Promise<DrivesState> {
  const [upcoming, past] = await Promise.all([listUpcomingDrives(), listPastDrives()]);
  const limited = upcoming.filter((d) => d.capacity !== null).map((d) => d.id);
  // Spots are a nice-to-have: if the count fails, still show the drives.
  const taken = await spotsTaken(limited).catch(() => ({}));
  return { status: "ready", upcoming, past, taken };
}

/** Loads the public drives list in the browser (never during prerender). */
export function useDrives() {
  const [state, setState] = useState<DrivesState>({ status: "loading" });

  const load = useCallback(async () => {
    if (!getSupabase()) {
      setState({ status: "unavailable" });
      return;
    }
    setState({ status: "loading" });
    try {
      setState(await loadDrives());
    } catch {
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Count a new registration straight away so "spots left" stays honest. */
  const addTaken = useCallback((driveId: string, people: number) => {
    setState((s) =>
      s.status === "ready"
        ? { ...s, taken: { ...s.taken, [driveId]: (s.taken[driveId] ?? 0) + people } }
        : s,
    );
  }, []);

  return { state, reload: load, addTaken };
}
