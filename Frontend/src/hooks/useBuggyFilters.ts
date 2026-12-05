import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { BuggyStatus } from "@/api/types";
import type { BuggyFilters } from "@/api/buggies";
import { encodeFilters, parseFilters } from "@/lib/filters";

export interface UseBuggyFiltersResult {
  filters: BuggyFilters;
  /** Merge a partial update into the URL state. */
  setFilters: (update: Partial<BuggyFilters>) => void;
  /** Toggle one value inside an array-valued filter (status/features). */
  toggleValue: (key: "status" | "features", value: string | number) => void;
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
    (key: "status" | "features", value: string | number) => {
      setSearchParams(
        (prev) => {
          const next = { ...parseFilters(prev) };
          if (key === "status") {
            const current = next.status ?? [];
            next.status = current.includes(value as BuggyStatus)
              ? current.filter((v) => v !== value)
              : [...current, value as BuggyStatus];
          } else {
            const current = next.features ?? [];
            const id = Number(value);
            next.features = current.includes(id)
              ? current.filter((v) => v !== id)
              : [...current, id];
          }
          return encodeFilters(next);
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
