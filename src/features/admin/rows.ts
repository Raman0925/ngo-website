/**
 * The list after saving `saved`: an edited row is replaced where it is (so it doesn't jump
 * around), and a new row goes first. Doesn't change the input.
 */
export function upsertRow<T extends { id: string }>(rows: T[], saved: T): T[] {
  const exists = rows.some((row) => row.id === saved.id);
  return exists ? rows.map((row) => (row.id === saved.id ? saved : row)) : [saved, ...rows];
}
