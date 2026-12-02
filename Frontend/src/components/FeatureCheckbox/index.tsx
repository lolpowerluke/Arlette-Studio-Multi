import { useId } from "react";
import type { BuggyFeature } from "@/api/types";
import { featureLabels } from "@/lib/labels";
import s from "./style.module.css";

interface Props {
  feature: BuggyFeature;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Labeled checkbox for one BuggyFeature — used by FilterPanel and BuggyForm. */
export default function FeatureCheckbox({ feature, checked, onChange }: Props) {
  const id = useId();

  return (
    <div className={s.row}>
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
