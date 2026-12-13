import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { listLiveAnnouncements } from "./api";

export const liveAnnouncementsQuery = queryOptions({
  queryKey: queryKeys.announcements.live(),
  queryFn: () => listLiveAnnouncements(),
});
