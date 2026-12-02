import { Link, useNavigate } from "react-router-dom";
import s from "./style.module.css";

interface Props {
  label?: string;
  /** Explicit target; when omitted, goes back in history. */
  to?: string;
}

/** "Back Btn" — arrow plus label ("Terug naar overzicht" / "Teruggaan"). */
export default function BackButton({ label = "Teruggaan", to }: Props) {
  const navigate = useNavigate();

  return to ? (
    <Link className={s.back} to={to}>
      <span className={s.arrow} aria-hidden="true">←</span>
      {label}
    </Link>
  ) : (
    <button className={s.back} type="button" onClick={() => navigate(-1)}>
      <span className={s.arrow} aria-hidden="true">←</span>
      {label}
    </button>
  );
}
