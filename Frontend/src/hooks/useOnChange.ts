import { useState } from "react";

/**
 * Calls onChange during render when value changes (starts at null).
 * The "adjust state on prop change" pattern, e.g. copying fetched data into local state.
 */
export function useOnChange<T>(value: T | null, onChange: (value: T | null) => void): void {
  const [prev, setPrev] = useState<T | null>(null);
  if (value !== prev) {
    setPrev(value);
    onChange(value);
  }
}
