// Helpers for id/name lists kept in local state.

/** Dutch string order. */
export const compareNl = (a: string, b: string): number => a.localeCompare(b, "nl");

export const byName = (a: { name: string }, b: { name: string }): number => compareNl(a.name, b.name);

export const sortByName = <T extends { name: string }>(list: T[]): T[] => [...list].sort(byName);

export const replaceById = <T extends { id: number }>(list: T[], item: T): T[] =>
  list.map((other) => (other.id === item.id ? item : other));

export const removeById = <T extends { id: number }>(list: T[], id: number): T[] =>
  list.filter((other) => other.id !== id);
