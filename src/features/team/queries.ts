import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { listPublishedTeam } from "./api";

export const publishedTeamQuery = queryOptions({
  queryKey: queryKeys.team.published(),
  queryFn: () => listPublishedTeam(),
});
