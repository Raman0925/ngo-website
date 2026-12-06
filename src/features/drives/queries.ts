import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import type { Drive } from "~/lib/supabase/database.types";
import { listPastDrives, listUpcomingDrives, registerForDrive, spotsTaken } from "./api";
import type { RegistrationValues } from "./shared";

export interface PublicDrives {
  upcoming: Drive[];
  past: Drive[];
  /** People registered per drive id. */
  taken: Record<string, number>;
}

async function loadPublicDrives(): Promise<PublicDrives> {
  const [upcoming, past] = await Promise.all([listUpcomingDrives(), listPastDrives()]);
  const limited = upcoming.filter((d) => d.capacity !== null).map((d) => d.id);
  // Spots are a nice-to-have: if the count fails, still show the drives.
  const taken = await spotsTaken(limited).catch(() => ({}));
  return { upcoming, past, taken };
}

/** Upcoming and past drives for /events, with spots taken on the limited ones. */
export const publicDrivesQuery = queryOptions({
  queryKey: queryKeys.drives.public(),
  queryFn: () => loadPublicDrives(),
});

/** People registered per drive, for the given drive ids. */
export const spotsTakenQuery = (driveIds: string[]) =>
  queryOptions({
    queryKey: queryKeys.drives.spotsTaken(driveIds),
    queryFn: () => spotsTaken(driveIds),
  });

/** Register for a drive; updates spots left and refreshes "My drives" and staff counts. */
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
      // Count already updated above: mark the list stale without refetching it right away.
      void queryClient.invalidateQueries({
        queryKey: publicDrivesQuery.queryKey,
        refetchType: "none",
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.drives.allSpotsTaken() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.registrations.all });
    },
  });
}
