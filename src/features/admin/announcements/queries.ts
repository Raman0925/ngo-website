import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { withoutId, withSaved } from "~/lib/query/list-updaters";
import type { AnnouncementInsert } from "~/lib/supabase/database.types";
import { deleteAnnouncement, listAnnouncements, saveAnnouncement } from "./api";

export const adminAnnouncementsQuery = queryOptions({
  queryKey: queryKeys.announcements.admin(),
  queryFn: () => listAnnouncements(),
});

/** Create (no id) or update an announcement; the home page picks it up on its next load. */
export function useSaveAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ values, id }: { values: AnnouncementInsert; id?: string }) =>
      saveAnnouncement(values, id),
    onSuccess: (saved) => {
      queryClient.setQueryData(adminAnnouncementsQuery.queryKey, withSaved(saved));
      void queryClient.invalidateQueries({ queryKey: queryKeys.announcements.live() });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAnnouncement(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData(adminAnnouncementsQuery.queryKey, withoutId(id));
      void queryClient.invalidateQueries({ queryKey: queryKeys.announcements.live() });
    },
  });
}
