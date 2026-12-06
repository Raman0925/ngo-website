import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LoadFailed } from "./load-failed";

interface QueryViewProps<T> {
  query: UseQueryResult<T>;
  loadingText: string;
  children: (data: T) => ReactNode;
}

/** Shows a staff list once loaded, "Loading…" before, or the error with "Try again". */
export function QueryView<T>({ query, loadingText, children }: QueryViewProps<T>) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError && !query.isFetching) {
    return <LoadFailed message={query.error.message} onRetry={() => void query.refetch()} />;
  }
  return <p className="text-ink-soft">{loadingText}</p>;
}
