import { useState } from "react";
import { errorMessage } from "@/lib/errors";

/** Runs an async action, catching its error into `error` (via toMessage). */
export function useRun(toMessage: (err: unknown) => string = errorMessage) {
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>): Promise<void> => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(toMessage(err));
    }
  };

  return { run, error, setError };
}
