import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { listPublishedJobs } from "./api";

export const publishedJobsQuery = queryOptions({
  queryKey: queryKeys.jobs.published(),
  queryFn: () => listPublishedJobs(),
});
