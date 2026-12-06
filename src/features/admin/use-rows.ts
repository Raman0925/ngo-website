import { useCallback, useEffect, useState } from "react";

/**
 * Load a tab's list once when it opens, with a way to try again.
 * `rows` is null until the first load succeeds; `loadError` is the plain-words reason a load
 * failed ("" otherwise). Pass a function that doesn't change between renders, like `listAllJobs`.
 */
export function useRows<T>(loader: () => Promise<T[]>, fallbackError: string) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [loadError, setLoadError] = useState("");

  const reload = useCallback(async () => {
    setLoadError("");
    try {
      setRows(await loader());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : fallbackError);
    }
  }, [loader, fallbackError]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { rows, setRows, loadError, reload };
}
