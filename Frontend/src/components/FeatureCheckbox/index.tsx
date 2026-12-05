import { useId } from "react";
import s from "./style.module.css";

interface Props {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Pill look (buggy form) instead of a plain checkbox row. */
  chip?: boolean;
}

/** Labeled checkbox for one buggy feature — used by FilterPanel and BuggyForm. */
export default function FeatureCheckbox({ label, checked, onChange, chip = false }: Props) {
  const id = useId();

  return (
    <div className={`${s.row} ${chip ? s.chip : ""}`}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
