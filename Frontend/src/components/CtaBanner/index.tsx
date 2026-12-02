import { Link } from "react-router-dom";
import s from "./style.module.css";

/** "Group 136" — "Klaar voor het volgende avontuur? – Klik hier": opens the needs wizard. */
export default function CtaBanner() {
  return (
    <section className={s.banner}>
      <p className={s.text}>Klaar voor het volgende avontuur?</p>
      <Link className={`btn ${s.button}`} to="/noden">
        Klik hier
      </Link>
    </section>
  );
}
