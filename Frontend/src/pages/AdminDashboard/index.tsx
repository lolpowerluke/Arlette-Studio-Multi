import { Link } from "react-router-dom";
import { getDashboard } from "@/api";
import type { BuggyStatus, DashboardStats } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { statusLabels } from "@/lib/labels";
import s from "./style.module.css";

const BUGGY_STATUS_ORDER: BuggyStatus[] = [
  "beschikbaar",
  "uitgeleend",
  "te_herstellen",
  "in_reparatie",
];

/** Admin dashboard ("Kiara changes" variant): Welkom + three cards. */
export default function AdminDashboard() {
  const { user } = useAuth();
  const { data, error, loading } = useApi<DashboardStats>(() => getDashboard(), []);

  return (
    <main>
      <Container>
        <h1>
          Welkom{user ? `, ${user.firstName}` : ""}
        </h1>

        {loading && <p className={s.message}>Laden…</p>}
        {error && (
          <p className={s.message} role="alert">
            {error}
          </p>
        )}

        {data && (
          <div className={s.cards}>
            <section className={`card ${s.card}`}>
              <h2>Vrijwilligers</h2>
              <p className={s.stat}>
                Gebruikte accounts: {data.volunteers.used}
                <span className={s.statTotal}> / Totaal aantal: {data.volunteers.total}</span>
              </p>
              <Link className="btn" to="/admin/vrijwilligers">
                Bekijken
              </Link>
            </section>

            <section className={`card ${s.card}`}>
              <h2>Buggy&rsquo;s</h2>
              <dl className={s.statusList}>
                {BUGGY_STATUS_ORDER.map((status) => (
                  <div key={status}>
                    <dt>{statusLabels[status]}</dt>
                    <dd>{data.buggies[status]}</dd>
                  </div>
                ))}
              </dl>
              <Link className="btn" to="/admin/buggies">
                Bekijken
              </Link>
            </section>

            <section className={`card ${s.card}`}>
              <h2>Website</h2>
              <p className={s.websiteText}>
                Buffer tijd, minimum prijs en website-kleuren beheer je op de website-pagina.
              </p>
              <Link className="btn" to="/admin/website">
                Bekijken
              </Link>
            </section>
          </div>
        )}
      </Container>
    </main>
  );
}
