import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import s from "./style.module.css";

interface Props {
  /** Picture on the left (buggy frame, avatar…); fills a fixed-size square. */
  media: ReactNode;
  title: string;
  /** Detail lines under the title, one <p> each. */
  children: ReactNode;
  /** Omit both for a read-only row. */
  editTo?: string;
  onDelete?: () => void;
}

/** One row of an admin overview: the shared look of BuggyCardAdmin and VolunteerCard. */
export default function AdminRow({ media, title, children, editTo, onDelete }: Props) {
  return (
    <article className={`rowCard ${s.row}`}>
      <div className={s.media}>{media}</div>
      <div className={s.info}>
        <h3>{title}</h3>
        {children}
      </div>
      {(editTo || onDelete) && (
      <div className={s.actions}>
        {editTo && (
        <Link className="iconBtn" to={editTo} aria-label={`${title} aanpassen`}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3 17.2V21h3.8L17.8 10 14 6.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z" />
          </svg>
        </Link>
        )}
        {onDelete && (
        <button className="iconBtn iconBtnDelete" type="button" onClick={onDelete} aria-label={`${title} verwijderen`}>
          ✕
        </button>
        )}
      </div>
      )}
    </article>
  );
}
