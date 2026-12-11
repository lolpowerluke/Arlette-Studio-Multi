import { useEffect, useRef } from "react";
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

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        // Keep a parent Modal from also closing
        e.stopPropagation();
        onCancel();
      }}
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
      <h2 className={s.title}>{title}</h2>
      <p className={s.text}>{text}</p>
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
