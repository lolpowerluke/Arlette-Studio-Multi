import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import BuggyFrame from "@/components/BuggyFrame";
import { SCRAPPED_RETENTION_DAYS, statusLabels } from "@/lib/labels";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
  /** Omit to hide the delete button (technieker). */
  onDelete?: () => void;
}

/** Admin overview card for the grid view: catalogue card look, BuggyCardAdmin info. */
export default function BuggyCardAdminGrid({ buggy, onDelete }: Props) {
  const title = `${buggy.brand} - ${buggy.name}`;

  return (
    <article className={s.card}>
      <BuggyFrame src={buggy.images[0]} alt={buggy.name} />
      <div className={s.info}>
        <div className={s.head}>
          <div>
            <h3 className={s.name}>{buggy.name}</h3>
            <p className={s.brand}>{buggy.brand}</p>
          </div>
          <div className={s.actions}>
            <Link className={s.icon} to={`/admin/buggies/${buggy.id}`} aria-label={`${title} aanpassen`}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 17.2V21h3.8L17.8 10 14 6.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z" />
              </svg>
            </Link>
            {onDelete && (
              <button className={`${s.icon} ${s.delete}`} type="button" onClick={onDelete} aria-label={`${title} verwijderen`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 4 20 20M20 4 4 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        </div>
        <dl className={s.specs}>
          <div>
            <dt>Status:</dt>
            <dd>{statusLabels[buggy.status]}</dd>
          </div>
          <div>
            <dt>Locatie:</dt>
            <dd>{buggy.zone}</dd>
          </div>
          <div>
            <dt>Max Gewicht Kind:</dt>
            <dd>{buggy.maxWeightKg}kg</dd>
          </div>
        </dl>
        {buggy.scrappedAt && (
          <p className={s.note}>
            Wordt verwijderd op{" "}
            {new Date(new Date(buggy.scrappedAt).getTime() + SCRAPPED_RETENTION_DAYS * 86_400_000).toLocaleDateString("nl-BE")}
          </p>
        )}
      </div>
      <Link className={`btn ${s.button}`} to={`/admin/buggies/${buggy.id}/paspoort`}>
        Paspoort Openen
      </Link>
    </article>
  );
}
