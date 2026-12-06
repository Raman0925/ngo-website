import { useQuery } from "@tanstack/react-query";
import { getSupabase } from "~/lib/supabase/client";
import { publicDrivesQuery, type PublicDrives } from "./queries";

export type DrivesState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "error" }
  | ({ status: "ready" } & PublicDrives);

/** The public drives list, loaded in the browser (never during prerender). */
export function useDrives() {
  const available = getSupabase() !== null;
  const query = useQuery({ ...publicDrivesQuery, enabled: available });

  let state: DrivesState;
  if (!available) state = { status: "unavailable" };
  else if (query.isSuccess) state = { status: "ready", ...query.data };
  // While "Try again" is loading, show the spinner rather than the old error.
  else if (query.isError && !query.isFetching) state = { status: "error" };
  else state = { status: "loading" };

  return { state, reload: () => void query.refetch() };
}
