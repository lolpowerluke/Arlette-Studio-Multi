import { useEffect, useId, useRef, type ReactNode } from "react";
import { useDismiss } from "@/hooks/useDismiss";
import s from "./style.module.css";

interface Props {
  title: string;
  /** Escape or a click outside: cancel, or the only button. The parent decides whether to close. */
  onClose: () => void;
  children: ReactNode;
  /** Shown before the title. */
  icon?: ReactNode;
}

/** Cream dialog over a dimmed page. Open for as long as it is rendered. */
export default function Modal({ title, onClose, children, icon }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    // Back to the opener on close (unmounting skips the dialog's own focus return)
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  useDismiss(ref, onClose);

  return (
    <dialog
      ref={ref}
      className={s.modal}
      aria-labelledby={titleId}
    >
      <h2 className={s.title} id={titleId}>
        {icon}
        {title}
      </h2>
      {children}
    </dialog>
  );
}
