/** What one calendar day looks like. All dates are YYYY-MM-DD. */
export interface DayState {
  /** Can't be picked: before minDate or after maxDate. */
  disabled: boolean;
  /** From today up to (not incl.) minDate: struck through. */
  buffer: boolean;
  /** The chosen pickup date: the dot. */
  selected: boolean;
  /** Inside the rental period (selected day up to and incl. rangeEnd). */
  inRange: boolean;
  /** Selected day with a period after it: the band starts halfway the dot. */
  rangeStart: boolean;
}

interface Opts {
  today: string;
  minDate: string;
  maxDate?: string;
  value: string;
  rangeEnd?: string;
}

export function dayState(iso: string, { today, minDate, maxDate, value, rangeEnd }: Opts): DayState {
  const selected = !!value && iso === value;
  const hasRange = !!value && !!rangeEnd && rangeEnd > value;
  return {
    disabled: iso < minDate || (!!maxDate && iso > maxDate),
    buffer: iso >= today && iso < minDate,
    selected,
    inRange: hasRange && iso >= value && iso <= rangeEnd!,
    rangeStart: selected && hasRange,
  };
}
