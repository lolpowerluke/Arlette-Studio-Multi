/**
 * Remembers a page's filter query string for the browser session, so a bare
 * link back to the page (e.g. "Terug" on a product page) restores the filters.
 * sessionStorage can throw (privacy mode, quota): then nothing is remembered.
 */
const PREFIX = "filters:";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const session = (): Store | null => {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
};

/** Store the query (without "?"); an empty query forgets it. */
export function saveFilterQuery(key: string, query: string, store: Store | null = session()): void {
  try {
    if (query) store?.setItem(PREFIX + key, query);
    else store?.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

/** The stored query, or null. */
export function loadFilterQuery(key: string, store: Store | null = session()): string | null {
  try {
    return store?.getItem(PREFIX + key) || null;
  } catch {
    return null;
  }
}
