import { Link } from "react-router-dom";
import { CloseIcon, EditIcon } from "@/components/Icons";

interface Props {
  /** Used in the aria-labels. */
  title: string;
  editTo?: string;
  onDelete?: () => void;
  className?: string;
  /** Defaults to the global iconBtn look. */
  buttonClassName?: string;
  editClassName?: string;
  deleteClassName?: string;
  /** Icon size in px; omit to size by CSS. */
  size?: number;
}

/** Pencil link + ✕ button of an admin row or card. */
export default function RowActions({
  title,
  editTo,
  onDelete,
  className,
  buttonClassName = "iconBtn",
  editClassName = "",
  deleteClassName = "iconBtnDelete",
  size,
}: Props) {
  if (!editTo && !onDelete) return null;
  return (
    <div className={className}>
      {editTo && (
        <Link className={`${buttonClassName} ${editClassName}`} to={editTo} aria-label={`${title} aanpassen`}>
          <EditIcon width={size} height={size} />
        </Link>
      )}
      {onDelete && (
        <button
          className={`${buttonClassName} ${deleteClassName}`}
          type="button"
          onClick={onDelete}
          aria-label={`${title} verwijderen`}
        >
          <CloseIcon width={size} height={size} />
        </button>
      )}
    </div>
  );
}
