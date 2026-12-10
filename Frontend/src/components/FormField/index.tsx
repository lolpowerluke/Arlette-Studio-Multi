import { useId, type InputHTMLAttributes } from "react";
import InfoTip from "@/components/InfoTip";
import s from "./style.module.css";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Server field error (ApiError.fields[name]) shown under the input. */
  error?: string;
  /** Explanation shown in an "i" tooltip next to the label. */
  hint?: string;
}

/**
 * Label + input + field error in one, for the contract's error.fields flow.
 * The input itself is global-styled by css/input.css.
 */
export default function FormField({ label, error, hint, id, className, ...inputProps }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className={`${s.field} ${className ?? ""}`}>
      <span className={s.labelRow}>
        <label htmlFor={inputId}>{label}</label>
        {hint && <InfoTip text={hint} label={label} />}
      </span>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...inputProps}
      />
      {error && (
        <p className={s.fieldError} id={`${inputId}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
