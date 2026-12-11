import type { ReactNode } from "react";

interface Props {
  className?: string;
  id?: string;
  /** Nothing renders when empty. */
  children?: ReactNode;
}

/** Error line announced to screen readers. */
export default function ErrorText({ className, id, children }: Props) {
  if (!children) return null;
  return (
    <p className={className} id={id} role="alert">
      {children}
    </p>
  );
}
