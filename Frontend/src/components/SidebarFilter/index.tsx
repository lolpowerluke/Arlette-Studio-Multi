import { useId, useState } from "react";
import s from "./style.module.css";

interface Props {
  title: string;
  /** swatch: a CSS background, drawn as a dot after the name (colour filter). */
  filters: { name: string, amount?: number, swatch?: string }[];
  selected: string[];
  onToggle: (option: string) => void;
  /** Start folded open (default: closed). */
  defaultOpen?: boolean;
}

/** Fold-out filter section; the header is a real button, so it opens with Enter/Space too. */
export default function SidebarFilter({ title, filters, selected, onToggle, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const listId = useId();
  return (
    <div className={`${s.filter} ${open ? s.open : ""}`}>
      <button
        type="button"
        className={s.toggle}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        <span>{title}</span>
        <span className={s.chevron} aria-hidden="true" />
      </button>
      {/* Stays in the DOM so it can animate; inert keeps the options out of the tab order while closed */}
      <div id={listId} className={s.optionList} role="group" aria-label={title} inert={!open}>
        <div className={s.inner}>
          {filters.map((f) => {
            const checked = selected.includes(f.name);
            return (
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                key={f.name}
                className={`${s.option} ${checked ? s.checked : ""} ${f.amount === 0 ? s.empty : ""}`}
                onClick={() => onToggle(f.name)}
              >
                <span className={s.optionLeft}>
                  <span className={s.box} />
                  <span className={s.optionName}>{f.name}</span>
                  {f.swatch && (
                    <span className={s.swatch} style={{ background: f.swatch }} aria-hidden="true" />
                  )}
                </span>
                {f.amount !== undefined && (
                  <span className={s.optionAmount}>{f.amount}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  )
}
