import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import type { Drive } from "~/lib/supabase/database.types";
import { listPastDrives, listUpcomingDrives, registerForDrive, spotsTaken } from "./api";
import type { RegistrationValues } from "./shared";

export interface PublicDrives {
  upcoming: Drive[];
  past: Drive[];
  taken: Record<string, number>;
}

async function loadPublicDrives(): Promise<PublicDrives> {
  const [upcoming, past] = await Promise.all([listUpcomingDrives(), listPastDrives()]);
  const limited = upcoming.filter((d) => d.capacity !== null).map((d) => d.id);
  const taken = await spotsTaken(limited).catch(() => ({}));
  return { upcoming, past, taken };
}

export const publicDrivesQuery = queryOptions({
  queryKey: queryKeys.drives.public(),
  queryFn: () => loadPublicDrives(),
});

export const spotsTakenQuery = (driveIds: string[]) =>
  queryOptions({
    queryKey: queryKeys.drives.spotsTaken(driveIds),
    queryFn: () => spotsTaken(driveIds),
  });

export function useRegisterForDrive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ driveId, values }: { driveId: string; values: RegistrationValues }) =>
      registerForDrive(driveId, values),
    onSuccess: (_registrationId, { driveId, values }) => {
      queryClient.setQueryData(publicDrivesQuery.queryKey, (drives) =>
        drives
          ? {
              ...drives,
              taken: {
                ...drives.taken,
                [driveId]: (drives.taken[driveId] ?? 0) + values.partySize,
              },
            }
          : drives,
      );
      void queryClient.invalidateQueries({
        queryKey: publicDrivesQuery.queryKey,
        refetchType: "none",
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.drives.allSpotsTaken() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.registrations.all });
    },
  });
}
