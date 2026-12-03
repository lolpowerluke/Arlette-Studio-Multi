import { useId } from "react";
import type { BuggyFeature } from "@/api/types";
import { featureLabels } from "@/lib/labels";
import s from "./style.module.css";

interface Props {
  feature: BuggyFeature;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Pill look (buggy form) instead of a plain checkbox row. */
  chip?: boolean;
}

/** Labeled checkbox for one BuggyFeature — used by FilterPanel and BuggyForm. */
export default function FeatureCheckbox({ feature, checked, onChange, chip = false }: Props) {
  const id = useId();

  return (
    <div className={`${s.row} ${chip ? s.chip : ""}`}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label htmlFor={id}>{featureLabels[feature]}</label>
    </div>
  );
}
