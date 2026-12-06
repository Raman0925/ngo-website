import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { getSupabase } from "~/lib/supabase/client";
import { publicDrivesQuery, type PublicDrives } from "./queries";

export type DrivesState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "error" }
  | ({ status: "ready" } & PublicDrives);

const subscribe = () => () => {};
const hasSupabase = () => getSupabase() !== null;
const assumeAvailableWhilePrerendering = () => true;

export function useDrives() {
  const available = useSyncExternalStore(subscribe, hasSupabase, assumeAvailableWhilePrerendering);
  const query = useQuery({ ...publicDrivesQuery, enabled: available });

  let state: DrivesState;
  if (!available) state = { status: "unavailable" };
  else if (query.isSuccess) state = { status: "ready", ...query.data };
  else if (query.isError && !query.isFetching) state = { status: "error" };
  else state = { status: "loading" };

  return { state, reload: () => void query.refetch() };
}
