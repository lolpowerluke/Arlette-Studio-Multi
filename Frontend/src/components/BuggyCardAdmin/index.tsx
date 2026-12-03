import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import { formatRentalMonths, statusLabels } from "@/lib/labels";
import BuggyFrame from "@/components/BuggyFrame";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
  onDelete: () => void;
}

/** Admin overview row ("BuggyCardAdm" in Figma). */
export default function BuggyCardAdmin({ buggy, onDelete }: Props) {
  return (
    <article className={`rowCard ${s.row}`}>
      <div className={s.image}>
        <BuggyFrame src={buggy.images[0]} alt={buggy.name} />
      </div>
      <div className={s.info}>
        <h3>
          {buggy.brand} - {buggy.name}
        </h3>
        <p>Status: {statusLabels[buggy.status]}</p>
        <p>Zone: {buggy.zone}</p>
        <p>Max. Gewicht: {buggy.maxWeightKg} kg</p>
        <p>Max. Uitleentijd: {formatRentalMonths(buggy.maxRentalMonths)}</p>
      </div>
      <div className={s.actions}>
        <Link className="iconBtn" to={`/admin/buggies/${buggy.id}`} aria-label={`${buggy.name} aanpassen`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 17.2V21h3.8L17.8 10 14 6.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z" />
        </svg>
        </Link>
        <button className="iconBtn iconBtnDelete" type="button" onClick={onDelete} aria-label={`${buggy.name} verwijderen`}>
          ✕
        </button>
      </div>
    </article>
  );
}
