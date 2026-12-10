import { useId, useRef, useState } from "react";
import s from "./style.module.css";

interface Props {
  /** What the field or setting is for. Plain text, shown on hover and keyboard focus. */
  text: string;
  /** Name of the thing explained, for the button's screen-reader label. */
  label: string;
}

const EDGE = 8; // px kept free at the window edges

/** Small "i" button next to a label; the explanation shows on hover and focus. */
export default function InfoTip({ text, label }: Props) {
  const id = useId();
  const bubble = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  // Centered above the "i" by default; slid sideways when that would leave the window.
  const place = (): void => {
    const rect = bubble.current?.getBoundingClientRect();
    if (!rect) return;
    const left = rect.left - shift;
    const right = rect.right - shift;
    if (right > window.innerWidth - EDGE) setShift(window.innerWidth - EDGE - right);
    else if (left < EDGE) setShift(EDGE - left);
    else setShift(0);
  };

  return (
    <span className={s.tip} onMouseEnter={place} onFocus={place}>
      <button type="button" className={s.icon} aria-label={`Uitleg: ${label}`} aria-describedby={id}>
        i
      </button>
      <span
        ref={bubble}
        role="tooltip"
        id={id}
        className={s.bubble}
        style={{ transform: `translateX(calc(-50% + ${shift}px))` }}
      >
        {text}
      </span>
    </span>
  );
}
