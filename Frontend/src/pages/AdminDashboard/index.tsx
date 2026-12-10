import { useState } from "react";
import { Link } from "react-router-dom";
import { getBuggies, getDashboard, getSettings, setBuggyStatus } from "@/api";
import type { Buggy, BuggyStatus, Role } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/errors";
import { formatEuros } from "@/lib/format";
import { statusLabels } from "@/lib/labels";
import s from "./style.module.css";

const TILES: { status: BuggyStatus; text: string }[] = [
  { status: "te_herstellen", text: "wachten op een technieker" },
  { status: "in_reparatie", text: "momenteel in de werkplaats" },
  { status: "beschikbaar", text: "klaar om uit te lenen" },
  { status: "uitgeleend", text: "bij een gezin" },
];

const REPAIR: BuggyStatus[] = ["te_herstellen", "in_reparatie"];
/** What the repair list's select can switch to; "uitgeleend" only comes from rentals. */
const SELECTABLE: BuggyStatus[] = ["te_herstellen", "in_reparatie", "beschikbaar"];

type Filter = "open" | BuggyStatus;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "te_herstellen", label: "Te herstellen" },
  { value: "in_reparatie", label: "In reparatie" },
];

const ACCOUNT_LABELS: Record<Role, string> = {
  admin: "Admins",
  technieker: "Techniekers",
  vrijwilliger: "Vrijwilligers",
};

/** Dashboard for admins and techniekers: shortcut cards, the repair list and the status tiles. */
export default function AdminDashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const stats = useApi(() => getDashboard(), []);

  return (
    <main>
      <Container>
        <div className={s.heading}>
          <h1>Welkom{user ? `, ${user.firstName}` : ""}</h1>
          {/* A technieker has no prices, so no catalogue */}
          {isAdmin && (
            <Link className="btn" to="/catalogus">
              Naar catalogus
            </Link>
          )}
        </div>

        <div className={s.layout}>
          <div className={s.main}>
            <div className={s.cards}>
              <WorkshopCard buggies={stats.data?.buggies} />
              {isAdmin ? <AdminCards accounts={stats.data?.accounts} /> : <TechniekerCards />}
            </div>
            <RepairList onChange={stats.retry} />
          </div>

          <aside className={s.tiles} aria-label="Buggy's per status">
            {stats.error && (
              <p className={s.message} role="alert">
                {stats.error}
              </p>
            )}
            {TILES.map(({ status, text }) => (
              <section key={status} className={`${s.tile} ${s[status]}`}>
                <h2>{statusLabels[status]}</h2>
                <p className={s.count}>{stats.data ? stats.data.buggies[status] : "–"}</p>
                <p>{text}</p>
              </section>
            ))}
          </aside>
        </div>
      </Container>
    </main>
  );
}

function AdminCards({ accounts }: { accounts?: Record<Role, number> }) {
  const { data: settings } = useApi(() => getSettings(), []);

  return (
    <>
      <section className={s.card}>
        <h2>Accounts</h2>
        <ul className={s.accounts}>
          {(Object.keys(ACCOUNT_LABELS) as Role[]).map((role) => (
            <li key={role}>
              <Link className={s.roleLink} to={`/admin/vrijwilligers?rol=${role}`}>
                {ACCOUNT_LABELS[role]}
              </Link>
              <strong>{accounts ? accounts[role] : "–"}</strong>
            </li>
          ))}
        </ul>
        <Link className={s.textLink} to="/admin/vrijwilligers">
          Alle accounts
        </Link>
      </section>

      <section className={s.card}>
        <h2>Instellingen</h2>
        <dl className={s.settings}>
          <dt>Minimumprijs/dag</dt>
          <dd>{settings ? formatEuros(settings.minimumPrice ?? 0) : "–"}</dd>
          <dt>reservatietermijn</dt>
          <dd>{settings ? `${settings.bufferDays}–${settings.maxBufferDays} d` : "–"}</dd>
          <dt>Max. uitleentermijn</dt>
          <dd>{settings ? `${settings.maxRentalDays} d` : "–"}</dd>
        </dl>
        <div className={s.buttons}>
          <Link className="btn" to="/admin/website">
            Aanpassen
          </Link>
        </div>
      </section>

      <section className={s.card}>
        <h2>Catalogusbeheer</h2>
        <p>Buggy&rsquo;s in de catalogus toevoegen, aanpassen en verwijderen.</p>
        <div className={s.buttons}>
          <Link className="btn" to="/admin/buggies">
            Beheren
          </Link>
        </div>
      </section>
    </>
  );
}

/** Shortcut to the werkplaats, with what is waiting there. */
function WorkshopCard({ buggies }: { buggies?: Record<BuggyStatus, number> }) {
  const waiting: [BuggyStatus, string][] = [
    ["gereserveerd", "klaar te zetten of op te halen"],
    ["te_inspecteren", "na te kijken"],
    ["af_te_schrijven", "voorgesteld om af te schrijven"],
  ];
  return (
    <section className={`${s.card} ${s.highlight}`}>
      <h2>Werkplaats</h2>
      <ul className={s.accounts}>
        {waiting.map(([status, text]) => (
          <li key={status}>
            <span>{text}</span>
            <strong>{buggies ? buggies[status] : "–"}</strong>
          </li>
        ))}
      </ul>
      <div className={s.buttons}>
        <Link className="btn" to="/admin/werkplaats">
          Openen
        </Link>
      </div>
    </section>
  );
}

function TechniekerCards() {
  return (
    <>
      <section className={s.card}>
        <h2>Buggy&rsquo;s</h2>
        <p>Status, fiche en foto&rsquo;s bijwerken, nieuwe buggy&rsquo;s invoeren, paspoorten afdrukken.</p>
        <div className={s.buttons}>
          <Link className="btn" to="/admin/buggies/nieuw">
            Nieuwe buggy
          </Link>
          <Link className="btn btnOutline" to="/admin/buggies">
            Alle
          </Link>
        </div>
      </section>

      <section className={s.card}>
        <div className={s.cardTitle}>
          <h2>Catalogusgegevens</h2>
          <span className={s.badge}>Alleen lezen</span>
        </div>
        <p>Merken, types en kenmerken. Aanpassen kan enkel een admin.</p>
        <div className={s.buttons}>
          <Link className="btn" to="/admin/catalogusgegevens">
            Bekijken
          </Link>
        </div>
      </section>
    </>
  );
}

/** Buggies waiting for or in repair; the status select saves right away. */
function RepairList({ onChange }: { onChange: () => void }) {
  const { data, error, loading } = useApi(() => getBuggies({ all: true, status: REPAIR }), []);
  // Local copy so a buggy set to "beschikbaar" can leave the open list without a refetch
  const [changed, setChanged] = useState<Record<number, Buggy>>({});
  const [filter, setFilter] = useState<Filter>("open");
  const [saveError, setSaveError] = useState<string | null>(null);

  const rows = (data ?? [])
    .map((b) => changed[b.id] ?? b)
    .filter((b) => (filter === "open" ? REPAIR.includes(b.status) : b.status === filter));

  const change = async (buggy: Buggy, status: BuggyStatus): Promise<void> => {
    setSaveError(null);
    try {
      const updated = await setBuggyStatus(buggy.id, status);
      setChanged((c) => ({ ...c, [buggy.id]: updated }));
      onChange();
    } catch (err) {
      setSaveError(errorMessage(err));
    }
  };

  return (
    <section className={s.repair}>
      <div className={s.repairHead}>
        <h2>Buggy&rsquo;s in herstelling</h2>
        <div className={s.filters} role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={filter === f.value ? "btnSmall" : `btnSmall ${s.off}`}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className={s.message}>Laden…</p>}
      {(error ?? saveError) && (
        <p className={s.message} role="alert">
          {error ?? saveError}
        </p>
      )}

      {data && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Buggy</th>
                <th scope="col">Locatie</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((buggy) => (
                <tr key={buggy.id}>
                  <td className={s.code}>{buggy.code}</td>
                  <td>
                    <Link to={`/admin/buggies/${buggy.id}`}>
                      {buggy.brand} - {buggy.name}
                    </Link>
                  </td>
                  <td>{buggy.zone}</td>
                  <td>
                    <span className={s.selectWrap}>
                      <select
                        className={`${s.statusSelect} ${s[buggy.status]}`}
                        aria-label={`Status van ${buggy.name}`}
                        value={buggy.status}
                        onChange={(e) => void change(buggy, e.target.value as BuggyStatus)}
                      >
                        {SELECTABLE.map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                      <svg className={s.chevron} viewBox="0 0 12 8" aria-hidden="true">
                        <path d="M1 1l5 5 5-5" />
                      </svg>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className={s.message}>Niets te doen in deze lijst.</p>}
        </div>
      )}

      <Link className={s.textLink} to="/admin/buggies">
        Alle buggy&rsquo;s
      </Link>
    </section>
  );
}
