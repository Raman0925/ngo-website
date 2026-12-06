/**
 * The list after saving `saved`: an edited row is replaced where it is (so it doesn't jump
 * around), and a new row goes first. Doesn't change the input.
 */
export function upsertRow<T extends { id: string }>(rows: T[], saved: T): T[] {
  const exists = rows.some((row) => row.id === saved.id);
  return exists ? rows.map((row) => (row.id === saved.id ? saved : row)) : [saved, ...rows];
}

/** setQueryData updaters for a cached list; a list not loaded yet stays undefined. */
export const withSaved =
  <T extends { id: string }>(saved: T) =>
  (rows: T[] | undefined) =>
    rows && upsertRow(rows, saved);

export const withoutId =
  <T extends { id: string }>(id: string) =>
  (rows: T[] | undefined) =>
    rows?.filter((row) => row.id !== id);
