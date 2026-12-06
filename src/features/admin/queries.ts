import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId, withSaved } from "~/lib/query/list-updaters";
import type { DriveInsert, Registration } from "~/lib/supabase/database.types";
import { deleteDrive, listAllDrives, listRegistrations, saveDrive, setAttended } from "./api";

export const adminDrivesQuery = queryOptions({
  queryKey: queryKeys.drives.admin(),
  queryFn: () => listAllDrives(),
});

export const registrationsQuery = (driveId: string) =>
  queryOptions({
    queryKey: queryKeys.registrations.forDrive(driveId),
    queryFn: () => listRegistrations(driveId),
  });

/** Create (no id) or update a drive; /events picks it up on its next load. */
export function useSaveDrive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ values, id }: { values: DriveInsert; id?: string }) => saveDrive(values, id),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminDrivesQuery.queryKey, withSaved(saved));
      void queryClient.invalidateQueries({ queryKey: queryKeys.drives.public() });
    },
  });
}

export function useDeleteDrive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDrive(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData(adminDrivesQuery.queryKey, withoutId(id));
      void queryClient.invalidateQueries({ queryKey: queryKeys.drives.public() });
    },
  });
}

/** Save "attended" for one registration, then update the cached list. */
export function useSetAttended(driveId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ registration, attended }: { registration: Registration; attended: boolean }) =>
      setAttended(registration.id, attended),
    onSuccess: (_, { registration, attended }) =>
      queryClient.setQueryData(registrationsQuery(driveId).queryKey, (rows) =>
        rows?.map((r) => (r.id === registration.id ? { ...r, attended } : r)),
      ),
  });
}
