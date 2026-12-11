import { useId, useState, type ReactNode } from "react";
import s from "./style.module.css";

/** Yellow fold-out block of the middle column ("Specificaties", "Omschrijving"), animated like the catalogue filters. */
export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <section className={`${s.accordion} ${open ? s.accordionOpen : ""}`}>
      <h2>
        <button type="button" className={s.accordionToggle} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
          <span className={s.accordionTitle}>{title}</span>
          <span className={s.chevron} aria-hidden="true" />
        </button>
      </h2>
      {/* Stays in the DOM so it can animate; inert keeps it out of reach while closed */}
      <div id={bodyId} className={s.accordionBody} inert={!open}>
        <div>
          <div className={s.accordionContent}>{children}</div>
        </div>
      </div>
    </section>
  );
}

/** Selling points under the fold-outs, each with a checkmark. Text as in the design. */
const PROMISES = [
  "Een kinderwagen op maat van jouw gezin",
  "Veilig nagekeken en hersteld na elke huurperiode / Professioneel gereinigd & technisch gecontroleerd in eigen werkplaats",
  "Een kinderwagen op maat van jouw gezin",
];

export function Promises() {
  return (
    <ul className={s.promises}>
      {PROMISES.map((text, i) => (
        <li key={i}>
          <svg className={s.check} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
               strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 13l6 6L21 5" />
          </svg>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
