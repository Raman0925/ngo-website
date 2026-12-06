import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId } from "~/lib/query/list-updaters";
import { cancelRegistration, listMyRegistrations } from "./api";

export const myRegistrationsQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.registrations.mine(userId),
    queryFn: () => listMyRegistrations(userId),
  });

/** Cancel one of your registrations; frees the spot on /events and the staff counts. */
export function useCancelRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (registrationId: string) => cancelRegistration(registrationId),
    onSuccess: (_, registrationId) => {
      queryClient.setQueriesData<{ id: string }[]>(
        { queryKey: queryKeys.registrations.all },
        withoutId(registrationId),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.drives.all });
    },
  });
}
