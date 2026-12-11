import type { ReactNode } from "react";
import RowActions from "@/components/RowActions";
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

/** One row of an admin overview: the shared look of BuggyCardAdmin. */
export default function AdminRow({ media, title, children, editTo, onDelete }: Props) {
  return (
    <article className={`rowCard ${s.row}`}>
      <div className={s.media}>{media}</div>
      <div className={s.info}>
        <h3>{title}</h3>
        {children}
      </div>
      <RowActions className={s.actions} title={title} editTo={editTo} onDelete={onDelete} size={24} />
    </article>
  );
}
