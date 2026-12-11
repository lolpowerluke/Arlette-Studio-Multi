import { useEffect, useRef, type ReactNode } from "react";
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

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  useDismiss(ref, onClose);

  return (
    <dialog
      ref={ref}
      className={s.modal}
      aria-label={title}
    >
      <h2 className={s.title}>
        {icon}
        {title}
      </h2>
      {children}
    </dialog>
  );
}
