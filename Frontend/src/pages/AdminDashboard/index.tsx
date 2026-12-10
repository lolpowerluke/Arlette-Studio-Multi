import { Link } from "react-router-dom";
import { getDashboard } from "@/api";
import type { BuggyStatus, DashboardStats } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import PageHeading from "@/components/PageHeading";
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
        <PageHeading title={`Welkom${user ? `, ${user.firstName}` : ""}`}>
          <p>
            Hieronder vind je een overzicht van
            <br />
            alles wat je moet weten als admin.
          </p>
        </PageHeading>

        {loading && <p className={s.message}>Laden…</p>}
        {error && (
          <p className={s.message} role="alert">
            {error}
          </p>
        )}

        {data && (
          <div className={s.cards}>
            <section className={s.card}>
              <img src="/assets/VrijwilligerIcon.png" />
              <h2>Vrijwilligers</h2>
              <p>
                Gebruikte Accounts: {data.volunteers.used}
                <br />
                Totaal aantal: {data.volunteers.total}
              </p>
              <Link className={`btn ${s.button}`} to="/admin/vrijwilligers">
                Bekijk Overzicht
              </Link>
            </section>

            <section className={s.card}>
              <img src="/assets/logo_small.svg" />
              <h2>Buggy&rsquo;s</h2>
              <dl className={s.statusList}>
                {BUGGY_STATUS_ORDER.map((status) => (
                  <div key={status}>
                    <dt>{statusLabels[status]}:</dt>
                    <dd>{data.buggies[status]}</dd>
                  </div>
                ))}
              </dl>
              <Link className={`btn ${s.button}`} to="/admin/buggies">
                Bekijk Overzicht
              </Link>
            </section>

            <section className={s.card}>
              <img src="/assets/cursor.svg" />
              <h2>Instellingen</h2>
              <p>
                Hier kunt u de parameters van de website aanpassen
              </p>
              <Link className={`btn ${s.button}`} to="/admin/website">
                Bekijk Overzicht
              </Link>
            </section>
          </div>
        )}
      </Container>
    </main>
  );
}
