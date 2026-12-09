import { Link, Navigate, useLocation } from "react-router-dom";
import type { Order } from "@/api/types";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import { formatDateNl } from "@/lib/format";
import s from "./style.module.css";

type ResultState =
  | { order: Order; names: Record<number, string> }
  | { error: string };

/** After "Reservering plaatsen": "Hoera!!!" on success, or the error that stopped the order. */
export default function OrderResultPage() {
  const state = useLocation().state as ResultState | null;
  if (!state) return <Navigate to="/catalogus" replace />;

  return (
    <Container>
      <div className={s.layout}>
        {"order" in state ? <Success {...state} /> : <Failure error={state.error} />}
        <Illustration celebrate={"order" in state} />
      </div>
    </Container>
  );
}

function Success({ order, names }: { order: Order; names: Record<number, string> }) {
  return (
    <section className={s.message} role="status">
      <svg className={`${s.icon} ${s.ok}`} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="28" />
        <path d="M19 33l9 9 17-19" />
      </svg>
      <h1>Hoera!!!</h1>
      <p>
        Uw reservering is succesvol geregistreerd en wordt binnen de buffertijd verwerkt.
        {/* No mailer exists yet, so don't promise a confirmation email (see TASKS.md). */}
        De reservering staat op naam van <strong>{order.email}</strong>.
      </p>
      <ul className={s.items}>
        {order.items.map((item) => (
          <li key={item.rentalId}>
            <strong>{names[item.buggyId] ?? `Buggy ${item.buggyId}`}</strong>:{" "}
            {formatDateNl(item.startDate)} tot {formatDateNl(item.endDate)}
          </li>
        ))}
      </ul>
      <Link className="btn" to="/catalogus">Terug</Link>
    </section>
  );
}

function Failure({ error }: { error: string }) {
  return (
    <section className={s.message} role="alert">
      <svg className={`${s.icon} ${s.fail}`} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="28" />
        <path d="M22 22l20 20M42 22L22 42" />
      </svg>
      <h1>Oeps…</h1>
      <p>Uw reservering kon niet geplaatst worden. Uw lijst is bewaard, dus u kunt het meteen opnieuw proberen.</p>
      <p className={s.detail}>{error}</p>
      <div className={s.actions}>
        <Link className={`btn ${s.wide}`} to="/winkelwagen">Naar winkelwagen</Link>
        <BackButton to="/catalogus" label="Terug" />
      </div>
    </section>
  );
}

/** Pink buggy with confetti; theme colours so it follows the admin's palette. */
function Illustration({ celebrate }: { celebrate: boolean }) {
  return (
    <svg className={s.illustration} viewBox="0 0 340 300" aria-hidden="true">
      {/* confetti */}
      <g className={s.confetti} visibility={celebrate ? undefined : "hidden"}>
        <path d="M150 70c-14-6-12-24 2-22 10 2 6 16-4 14" fill="none" stroke="var(--accent-greenblue)" strokeWidth="7" strokeLinecap="round" />
        <path d="M196 52c10 8-8 16 2 24s-8 16 2 24" fill="none" stroke="var(--txt-dark)" strokeWidth="6" strokeLinecap="round" />
        <path d="M150 128c8-10 16 6 24-4s16 6 24-4" fill="none" stroke="var(--accent-greenblue)" strokeWidth="6" strokeLinecap="round" />
        <path d="M118 104l5 11 12 1-9 8 3 12-11-6-10 7 2-12-9-8 12-2z" fill="var(--accent-yellow)" />
        <path d="M178 26l3 7 8 1-6 5 2 8-7-4-7 5 1-8-6-5 8-1z" fill="var(--accent-yellow)" />
        <path d="M206 112l3 7 8 1-6 5 2 8-7-4-7 5 1-8-6-5 8-1z" fill="var(--accent-yellow)" />
        <circle cx="226" cy="40" r="6" fill="var(--accent-pink)" />
        <circle cx="172" cy="94" r="4" fill="var(--accent-pink)" />
        <circle cx="228" cy="90" r="4" fill="var(--accent-pink)" />
        <circle cx="190" cy="140" r="5" fill="var(--accent-pink)" />
        <circle cx="140" cy="150" r="4" fill="var(--accent-pink)" />
      </g>
      {/* handle */}
      <path d="M22 178l110-10 14 18" fill="none" stroke="var(--accent-pink)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="178" r="12" fill="var(--accent-pink)" />
      <circle cx="22" cy="178" r="4" fill="var(--bg-light)" />
      {/* hood + basket */}
      <path d="M232 122c22-8 60-6 68 18 6 18 2 40-6 52l-62-6z" fill="var(--accent-pink)" />
      <path d="M118 188h196c4 34-30 56-72 56h-64c-34 0-56-22-60-56z" fill="var(--accent-pink)" />
      <path d="M132 196h176" stroke="var(--bg-light)" strokeWidth="3" strokeLinecap="round" />
      {/* legs + wheels */}
      <path d="M190 240l-20 26M250 240l18 26" stroke="var(--accent-pink)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="164" cy="272" r="22" fill="none" stroke="var(--accent-pink)" strokeWidth="11" />
      <circle cx="274" cy="272" r="22" fill="none" stroke="var(--accent-pink)" strokeWidth="11" />
    </svg>
  );
}
