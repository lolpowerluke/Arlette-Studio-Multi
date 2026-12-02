import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import { formatRentalMonths, statusLabels } from "@/lib/labels";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
}

/** Admin overview card ("BuggyCardAdm" in Figma). */
export default function BuggyCardAdmin({ buggy }: Props) {
  return (
    <article className={s.card}>
      <header className={s.header}>
        <div>
          <h3 className={s.name}>{buggy.name}</h3>
          <p className={s.brand}>{buggy.brand}</p>
        </div>
        <span className={`${s.status} ${s[`status_${buggy.status}`]}`}>
          {statusLabels[buggy.status]}
        </span>
      </header>
      <dl className={s.details}>
        <div>
          <dt>Zone</dt>
          <dd>{buggy.zone}</dd>
        </div>
        <div>
          <dt>Max. Gewicht</dt>
          <dd>{buggy.maxWeightKg} kg</dd>
        </div>
        <div>
          <dt>Max. Uitleentijd</dt>
          <dd>{formatRentalMonths(buggy.maxRentalMonths)}</dd>
        </div>
      </dl>
      <Link className={`btn ${s.editButton}`} to={`/admin/buggies/${buggy.id}`}>
        Aanpassen
      </Link>
    </article>
  );
}
