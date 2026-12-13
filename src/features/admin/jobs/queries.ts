import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId, withSaved } from "~/lib/query/list-updaters";
import type { JobInsert } from "~/lib/supabase/database.types";
import { deleteJob, listAllJobs, saveJob } from "./api";

export const adminJobsQuery = queryOptions({
  queryKey: queryKeys.jobs.admin(),
  queryFn: () => listAllJobs(),
});

export function useSaveJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ values, id }: { values: JobInsert; id?: string }) => saveJob(values, id),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminJobsQuery.queryKey, withSaved(saved));
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs.published() });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteJob(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData(adminJobsQuery.queryKey, withoutId(id));
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobs.published() });
    },
  });
}
