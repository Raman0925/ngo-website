import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId, withSaved } from "~/lib/query/list-updaters";
import type { TeamMemberInsert } from "~/lib/supabase/database.types";
import { deleteTeamMember, listTeamMembers, saveTeamMember } from "./api";

export const adminTeamQuery = queryOptions({
  queryKey: queryKeys.team.admin(),
  queryFn: () => listTeamMembers(),
});

/** Add (no id) or update a person; /about/team picks it up on its next load. */
export function useSaveTeamMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ values, id }: { values: TeamMemberInsert; id?: string }) =>
      saveTeamMember(values, id),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminTeamQuery.queryKey, withSaved(saved));
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.published() });
    },
  });
}

export function useDeleteTeamMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTeamMember(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData(adminTeamQuery.queryKey, withoutId(id));
      void queryClient.invalidateQueries({ queryKey: queryKeys.team.published() });
    },
  });
}
