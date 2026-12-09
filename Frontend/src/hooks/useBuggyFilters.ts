import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { BuggyFilters } from "@/api/buggies";
import { encodeFilters, parseFilters, type ListFilterKey } from "@/lib/filters";

export interface UseBuggyFiltersResult {
  filters: BuggyFilters;
  /** Merge a partial update into the URL state. */
  setFilters: (update: Partial<BuggyFilters>) => void;
  /** Toggle one value inside an array-valued filter (status, features, brands, ...). */
  toggleValue: (key: ListFilterKey, value: string | number) => void;
  /** Clear all filters. */
  resetFilters: () => void;
}

/** Catalogue filter state, sourced from the URL search params (shareable/bookmarkable). */
export function useBuggyFilters(): UseBuggyFiltersResult {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (update: Partial<BuggyFilters>) => {
      setSearchParams(
        (prev) => encodeFilters({ ...parseFilters(prev), ...update }),
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const toggleValue = useCallback(
    (key: ListFilterKey, value: string | number) => {
      setSearchParams(
        (prev) => {
          const next = parseFilters(prev);
          // features holds numbers, every other list strings.
          const v = key === "features" ? Number(value) : String(value);
          const current = (next[key] ?? []) as (string | number)[];
          const updated = current.includes(v) ? current.filter((c) => c !== v) : [...current, v];
          return encodeFilters({ ...next, [key]: updated.length ? updated : undefined });
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return { filters, setFilters, toggleValue, resetFilters };
}
