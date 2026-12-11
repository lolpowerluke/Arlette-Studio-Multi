import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import s from "./style.module.css";

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string | number> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  "aria-label"?: string;
}

const ARROW_STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export default function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
}: SegmentedControlProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  // Tab stop: the selected option, or the first enabled one when that is disabled
  const tabStop = options[activeIndex]?.disabled ? (enabled[0] ?? activeIndex) : activeIndex;

  // Radio group keys: arrows (and Home/End) move to the next enabled option and select it.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const step = ARROW_STEPS[e.key];
    if (!enabled.length) return;
    let next: number | undefined;
    if (e.key === "Home") next = enabled[0];
    else if (e.key === "End") next = enabled[enabled.length - 1];
    else if (step) {
      const at = enabled.indexOf(activeIndex);
      next = enabled[(at + step + enabled.length) % enabled.length];
    }
    if (next === undefined) return;
    e.preventDefault();
    buttons.current[next]?.focus();
    if (next !== activeIndex) onChange(options[next].value);
  };

  const style = {
    "--count": options.length,
    "--index": activeIndex,
  } as CSSProperties;

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`${s.root} ${className ?? ""}`}
      style={style}
      onKeyDown={onKeyDown}
    >
      <div className={s.options}>
        <span className={s.indicator} aria-hidden="true" />
        {options.map((o, i) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={active}
              // one Tab stop for the group, on the selected option
              tabIndex={i === tabStop ? 0 : -1}
              ref={(el) => { buttons.current[i] = el; }}
              disabled={o.disabled}
              className={`${s.option} ${active ? s.active : ""}`}
              onClick={() => onChange(o.value)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
