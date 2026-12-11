import type { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows "Bezig…" and disables the button. */
  busy: boolean;
}

/** Form submit button with a busy state. */
export default function SubmitButton({ busy, className = "btn", disabled, children, ...props }: Props) {
  return (
    <button className={className} type="submit" disabled={busy || disabled} aria-busy={busy || undefined} {...props}>
      {busy ? "Bezig…" : children}
    </button>
  );
}
