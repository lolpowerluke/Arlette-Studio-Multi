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
export default function FormField({ label, error, hint, id, className, "aria-describedby": describedBy, ...inputProps }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  // keep a caller's own description and add the error to it
  const describedByIds = [describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`${s.field} ${className ?? ""}`}>
      <span className={s.labelRow}>
        <label htmlFor={inputId}>{label}</label>
        {hint && <InfoTip text={hint} label={label} />}
      </span>
      <input
        {...inputProps}
        id={inputId}
        aria-invalid={error ? true : inputProps["aria-invalid"]}
        aria-describedby={describedByIds}
      />
      {error && (
        <p className={s.fieldError} id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
