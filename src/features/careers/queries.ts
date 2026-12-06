import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import { listPublishedJobs } from "./api";

/** Published jobs for /careers. */
export const publishedJobsQuery = queryOptions({
  queryKey: queryKeys.jobs.published(),
  queryFn: () => listPublishedJobs(),
});
