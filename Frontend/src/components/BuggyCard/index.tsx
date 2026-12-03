import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import BuggyFrame from "@/components/BuggyFrame";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
}

/**
 * Catalogue card ("BuggyCard" / "BuggyCardNieuw" in Figma — one component).
 * Badge: "Tijdelijk uitgeleend" when lent out, otherwise from `isNew`.
 */
export default function BuggyCard({ buggy }: Props) {
  const lent = buggy.status === "uitgeleend";

  return (
    <article className={`${s.card} ${lent ? s.lent : ""}`}>
      <BuggyFrame src={buggy.images[0]} alt={buggy.name}>
        {lent ? (
          <span className={`${s.badge} ${s.lentBadge}`}>Tijdelijk uitgeleend</span>
        ) : buggy.isNew ? (
          <span className={`${s.badge} ${s.newBadge}`}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path
                d="M50 10Q56 34 63 36Q88 34 88 40Q69 56 69 62Q79 86 74 88Q55 73 50 73Q45 73 26 88Q21 86 31 62Q31 56 12 40Q12 34 37 36Q44 34 50 10Z"
                fill="var(--bg-light)"
                stroke="var(--accent-yellow)"
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </svg>
            <span>NIEUW!</span>
          </span>
        ) : (
          <span className={`${s.badge} ${s.lovedBadge}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 10 7 2M10 14 17 6M13 20 22 17" stroke="var(--accent-pink)" strokeWidth="4" strokeLinecap="round" />
            </svg>
            Pre-Loved
          </span>
        )}
      </BuggyFrame>
      <div className={s.info}>
        <h3 className={s.name}>{buggy.name}</h3>
        <p className={s.brand}>{buggy.brand}</p>
      </div>
      <Link className={`btn ${s.button}`} to={`/buggy/${buggy.id}`}>
        {buggy.status === "beschikbaar" ? "Reserveer Nu" : "Bekijk"}
      </Link>
    </article>
  );
}
