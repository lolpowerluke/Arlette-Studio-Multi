import { useEffect, useId, useRef } from "react";
import { useDismiss } from "@/hooks/useDismiss";
import s from "./style.module.css";

interface Props {
  title?: string;
  text: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Show the pink warning icon. */
  icon?: boolean;
}

/** Centered warning popup replacing window.confirm. */
export default function ConfirmDialog({
  title = "Opgelet!",
  text,
  confirmLabel,
  cancelLabel = "Annuleren",
  onConfirm,
  onCancel,
  icon = true,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const textId = useId();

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
  useDismiss(ref, onCancel);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby={titleId}
      aria-describedby={textId}
    >
      {icon && (
        <svg
          className={s.icon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 7v6M12 17h.01" />
        </svg>
      )}
      <h2 className={s.title} id={titleId}>{title}</h2>
      <p className={s.text} id={textId}>{text}</p>
      <div className={s.actions}>
        <button className="btn" type="button" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button className="btn btnOutline" type="button" onClick={onCancel}>
          {cancelLabel}
        </button>
      </div>
    </dialog>
  );
}
