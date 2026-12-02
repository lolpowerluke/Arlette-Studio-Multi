import { useEffect, useState, type DependencyList } from "react";
import { errorMessage } from "@/lib/errors";

interface UseApiResult<T> {
  /** Fetched data; null until the first success. */
  data: T | null;
  /** Error message (contract `error.message` via ApiError, or a fallback). */
  error: string | null;
  /** True until the first result (success or error) arrives. */
  loading: boolean;
  /** Re-run the fetcher (e.g. after a failed request). */
  retry: () => void;
}

/**
 * Fetch-state hook for read endpoints. Renders `loading` until the first
 * result, keeps stale data visible while refetching (deps changed or retry).
 *
 * `deps` works like useEffect deps: refetches when they change. Pass stable
 * values (primitives, memoized objects) — not inline object literals.
 * `fetcher` may be an inline closure over those values; it is intentionally
 * not part of the dependency comparison.
 */
export function useApi<T>(fetcher: () => Promise<T>, deps: DependencyList = []): UseApiResult<T> {
  const [result, setResult] = useState<{ data: T | null; error: string | null }>({
    data: null,
    error: null,
  });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((data) => {
        if (!cancelled) setResult({ data, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setResult({ data: null, error: errorMessage(err) });
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetcher is a closure over deps by design
  }, [...deps, nonce]);

  return {
    data: result.data,
    error: result.error,
    loading: result.data === null && result.error === null,
    retry: () => setNonce((n) => n + 1),
  };
}
