import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import s from "./style.module.css";

interface Props {
  title: string;
  /** Route of the "+" tile. Omit for a read-only list. */
  addTo?: string;
  addLabel?: string;
  /** Optional controls between the heading and the "+" tile (search…). */
  toolbar?: ReactNode;
  loading?: boolean;
  error?: string | null;
  /** Shown instead of the rows when there are none (null: nothing loaded yet). */
  emptyText?: string | null;
  className?: string;
  /** AdminRow elements. */
  children?: ReactNode;
}

/** The list half of an admin overview ("Bestaande …"): shared by buggies and volunteers. */
export default function AdminList({
  title,
  addTo,
  addLabel,
  toolbar,
  loading,
  error,
  emptyText,
  className,
  children,
}: Props) {
  return (
    <section className={className ? `${s.list} ${className}` : s.list}>
      <h2>{title}</h2>
      {toolbar}
      {addTo && (
        <Link className={`addTile ${s.add}`} to={addTo} aria-label={addLabel}>
          +
        </Link>
      )}

      {loading && <p className={s.message}>Laden…</p>}
      {error && (
        <p className={s.message} role="alert">
          {error}
        </p>
      )}
      {emptyText ? <p className={s.message}>{emptyText}</p> : <div className="rowList">{children}</div>}
    </section>
  );
}
