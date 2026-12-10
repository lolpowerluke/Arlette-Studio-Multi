import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  finishMaintenance,
  getBuggies,
  getStaffRentals,
  inspectBuggy,
  proposeScrap,
  rejectScrap,
  scrapBuggy,
  setRentalStatus,
  unscrapBuggy,
} from "@/api";
import type { Buggy, BuggyStatus, RentalStatus, StaffRental } from "@/api/types";
import Container from "@/components/Container";
import PageHeading from "@/components/PageHeading";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/errors";
import { SCRAPPED_RETENTION_DAYS, statusLabels } from "@/lib/labels";
import s from "./style.module.css";

type TabId = "klaarzetten" | "ophalen" | "uitgeleend" | "inspectie" | "onderhoud" | "afschrijven" | "afgeschreven";

interface Tab {
  id: TabId;
  label: string;
  rental?: RentalStatus;      // rental tabs: rentals in this status
  buggies?: BuggyStatus[];    // buggy tabs: buggies in these statuses
  adminOnly?: boolean;
}

// The order a buggy goes through: prep, pickup, with the family, inspection, maintenance, (scrap)
const TABS: Tab[] = [
  { id: "klaarzetten", label: "Klaarzetten", rental: "gereserveerd" },
  { id: "ophalen", label: "Klaar om op te halen", rental: "klaar" },
  { id: "uitgeleend", label: "Uitgeleend", rental: "opgehaald" },
  { id: "inspectie", label: "Te inspecteren", buggies: ["te_inspecteren"] },
  { id: "onderhoud", label: "Onderhoud", buggies: ["te_herstellen", "in_reparatie"] },
  { id: "afschrijven", label: "Af te schrijven", buggies: ["af_te_schrijven"] },
  { id: "afgeschreven", label: "Afgeschreven", buggies: ["afgeschreven"], adminOnly: true },
];

const BUGGY_STATUSES = TABS.flatMap((t) => t.buggies ?? []);

const formatDate = (iso: string | null): string =>
  iso ? new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("nl-BE") : "–";
const today = (): string => new Date().toISOString().slice(0, 10);

/** Deletion date of a scrapped buggy. */
function deletedOn(scrappedAt: string): string {
  const date = new Date(new Date(scrappedAt).getTime() + SCRAPPED_RETENTION_DAYS * 86_400_000);
  return date.toLocaleDateString("nl-BE");
}

/**
 * Werkplaats (admin, technieker): every step between an order and the buggy being lendable again.
 * Rentals: prep → pickup → back. Buggies: inspection → repair/cleaning → beschikbaar, or a scrap proposal
 * that only an admin can confirm.
 */
export default function Workshop() {
  const isAdmin = useAuth().user?.role === "admin";
  const tabs = TABS.filter((t) => isAdmin || !t.adminOnly);
  const [params, setParams] = useSearchParams();
  const tab = tabs.find((t) => t.id === params.get("tab")) ?? tabs[0];

  const rentals = useApi(() => getStaffRentals(), []);
  const buggies = useApi(
    () => getBuggies({ all: true, status: BUGGY_STATUSES.filter((st) => isAdmin || st !== "afgeschreven") }),
    [isAdmin],
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Runs a change, then reloads both lists: a rental step can move a buggy and the other way round
  const act = async (change: () => Promise<unknown>): Promise<void> => {
    setActionError(null);
    setBusy(true);
    try {
      await change();
      rentals.retry();
      buggies.retry();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const rentalsIn = (status: RentalStatus) => (rentals.data ?? []).filter((r) => r.status === status);
  const buggiesIn = (statuses: BuggyStatus[]) => (buggies.data ?? []).filter((b) => statuses.includes(b.status));
  const count = (t: Tab) => (t.rental ? rentalsIn(t.rental).length : buggiesIn(t.buggies ?? []).length);

  const loading = rentals.loading || buggies.loading;
  const error = rentals.error ?? buggies.error ?? actionError;

  return (
    <main>
      <Container>
        <PageHeading title="Werkplaats" backTo="/admin">
          <p>Buggy&rsquo;s klaarzetten, meegeven, terugnemen en nakijken.</p>
        </PageHeading>

        <div className={s.tabs} role="tablist" aria-label="Stap">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === tab.id}
              className={t.id === tab.id ? "btnSmall" : `btnSmall ${s.off}`}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
            >
              {t.label} <span className={s.count}>{count(t)}</span>
            </button>
          ))}
        </div>

        <section className={s.panel} role="tabpanel" aria-label={tab.label}>
          {loading && <p className={s.message}>Laden…</p>}
          {error && (
            <p className={s.message} role="alert">
              {error}
            </p>
          )}

          {tab.rental && rentals.data && (
            <RentalTable rentals={rentalsIn(tab.rental)} isAdmin={isAdmin} busy={busy} act={act} />
          )}
          {tab.id === "inspectie" && buggies.data && (
            <List empty="Geen buggy's om na te kijken.">
              {buggiesIn(["te_inspecteren"]).map((b) => (
                <Inspection key={b.id} buggy={b} busy={busy} act={act} />
              ))}
            </List>
          )}
          {tab.id === "onderhoud" && buggies.data && (
            <List empty="Geen buggy's in onderhoud.">
              {buggiesIn(["te_herstellen", "in_reparatie"]).map((b) => (
                <BuggyRow key={b.id} buggy={b}>
                  <p>Nog te doen: {todo(b)}</p>
                  <div className={s.actions}>
                    {b.needsRepair && (
                      <button className="btnSmall" disabled={busy} onClick={() => void act(() => finishMaintenance(b.id, { repaired: true }))}>
                        Hersteld
                      </button>
                    )}
                    {b.needsCleaning && (
                      <button className="btnSmall" disabled={busy} onClick={() => void act(() => finishMaintenance(b.id, { cleaned: true }))}>
                        Gekuist
                      </button>
                    )}
                    <button className={`btnSmall ${s.off}`} disabled={busy} onClick={() => void act(() => proposeScrap(b.id))}>
                      Voorstellen om af te schrijven
                    </button>
                  </div>
                </BuggyRow>
              ))}
            </List>
          )}
          {tab.id === "afschrijven" && buggies.data && (
            <List empty="Geen voorstellen om af te schrijven.">
              {buggiesIn(["af_te_schrijven"]).map((b) => (
                <BuggyRow key={b.id} buggy={b}>
                  {isAdmin ? (
                    <div className={s.actions}>
                      <button
                        className="btnSmall"
                        disabled={busy}
                        onClick={() => {
                          const ok = window.confirm(
                            `"${b.name}" afschrijven? De buggy wordt na ${SCRAPPED_RETENTION_DAYS} dagen verwijderd.`,
                          );
                          if (ok) void act(() => scrapBuggy(b.id));
                        }}
                      >
                        Afschrijven
                      </button>
                      <button className={`btnSmall ${s.off}`} disabled={busy} onClick={() => void act(() => rejectScrap(b.id))}>
                        Houden, terug naar onderhoud
                      </button>
                    </div>
                  ) : (
                    <p>Wacht op een admin.</p>
                  )}
                </BuggyRow>
              ))}
            </List>
          )}
          {tab.id === "afgeschreven" && buggies.data && (
            <List empty="Geen afgeschreven buggy's.">
              {buggiesIn(["afgeschreven"]).map((b) => (
                <BuggyRow key={b.id} buggy={b}>
                  <p>Wordt verwijderd op {b.scrappedAt ? deletedOn(b.scrappedAt) : "–"}.</p>
                  <div className={s.actions}>
                    <button className={`btnSmall ${s.off}`} disabled={busy} onClick={() => void act(() => unscrapBuggy(b.id))}>
                      Ongedaan maken
                    </button>
                  </div>
                </BuggyRow>
              ))}
            </List>
          )}
        </section>
      </Container>
    </main>
  );
}

type Act = (change: () => Promise<unknown>) => Promise<void>;

const NEXT_STEP: Partial<Record<RentalStatus, { status: RentalStatus; label: string }>> = {
  gereserveerd: { status: "klaar", label: "Klaargezet" },
  klaar: { status: "opgehaald", label: "Opgehaald" },
  opgehaald: { status: "terug", label: "Terug binnen" },
};

function RentalTable({ rentals, isAdmin, busy, act }: { rentals: StaffRental[]; isAdmin: boolean; busy: boolean; act: Act }) {
  if (!rentals.length) return <p className={s.message}>Niets te doen in deze stap.</p>;

  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Buggy</th>
            <th scope="col">Locatie</th>
            <th scope="col">Gezin</th>
            <th scope="col">Periode</th>
            <th scope="col">Actie</th>
          </tr>
        </thead>
        <tbody>
          {rentals.map((r) => {
            const next = NEXT_STEP[r.status];
            const overdue = r.status === "opgehaald" && r.endDate !== null && r.endDate < today();
            return (
              <tr key={r.id}>
                <td>
                  <Link to={`/admin/buggies/${r.buggy.id}`}>{r.buggy.name}</Link>
                  <div className={s.code}>
                    {r.buggy.code}
                    {r.buggy.intakeId && ` · ${r.buggy.intakeId}`}
                  </div>
                </td>
                <td>{r.buggy.zone}</td>
                <td>
                  {r.contactName}
                  <div>
                    <a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}>{r.phone}</a>
                  </div>
                  {r.email && <div className={s.muted}>{r.email}</div>}
                </td>
                <td>
                  {formatDate(r.startDate)} – {formatDate(r.endDate)}
                  {overdue && <div className={s.overdue}>Te laat terug</div>}
                </td>
                <td>
                  <div className={s.actions}>
                    {next && (
                      <button className="btnSmall" disabled={busy} onClick={() => void act(() => setRentalStatus(r.id, next.status))}>
                        {next.label}
                      </button>
                    )}
                    {isAdmin && (r.status === "gereserveerd" || r.status === "klaar") && (
                      <button
                        className={`btnSmall ${s.off}`}
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Verhuur van "${r.buggy.name}" aan ${r.contactName} annuleren?`)) {
                            void act(() => setRentalStatus(r.id, "geannuleerd"));
                          }
                        }}
                      >
                        Annuleren
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function todo(buggy: Buggy): string {
  const parts = [buggy.needsRepair && "herstellen", buggy.needsCleaning && "kuisen"].filter(Boolean);
  return parts.length ? parts.join(" en ") : "niets";
}

function List({ empty, children }: { empty: string; children: ReactNode[] }) {
  return children.length ? <ul className={s.list}>{children}</ul> : <p className={s.message}>{empty}</p>;
}

function BuggyRow({ buggy, children }: { buggy: Buggy; children: ReactNode }) {
  return (
    <li className={s.row}>
      <div>
        <Link className={s.name} to={`/admin/buggies/${buggy.id}`}>
          {buggy.brand} - {buggy.name}
        </Link>
        <div className={s.code}>
          {buggy.code}
          {buggy.intakeId && ` · ${buggy.intakeId}`} · Locatie {buggy.zone} · {statusLabels[buggy.status]}
        </div>
      </div>
      {children}
    </li>
  );
}

/** Repair and cleaning start ticked ("nog niet gedaan"); untick what isn't needed. */
function Inspection({ buggy, busy, act }: { buggy: Buggy; busy: boolean; act: Act }) {
  const [needsRepair, setNeedsRepair] = useState(buggy.needsRepair);
  const [needsCleaning, setNeedsCleaning] = useState(buggy.needsCleaning);
  const result = needsRepair || needsCleaning ? "naar onderhoud" : "terug beschikbaar";

  return (
    <BuggyRow buggy={buggy}>
      <fieldset className={s.checks}>
        <legend>Moet nog</legend>
        <label>
          <input type="checkbox" checked={needsRepair} onChange={(e) => setNeedsRepair(e.target.checked)} /> hersteld worden
        </label>
        <label>
          <input type="checkbox" checked={needsCleaning} onChange={(e) => setNeedsCleaning(e.target.checked)} /> gekuist worden
        </label>
      </fieldset>
      <div className={s.actions}>
        <button className="btnSmall" disabled={busy} onClick={() => void act(() => inspectBuggy(buggy.id, { needsRepair, needsCleaning }))}>
          Nagekeken: {result}
        </button>
        <button
          className={`btnSmall ${s.off}`}
          disabled={busy}
          onClick={() => void act(() => inspectBuggy(buggy.id, { needsRepair, needsCleaning, proposeScrap: true }))}
        >
          Voorstellen om af te schrijven
        </button>
      </div>
    </BuggyRow>
  );
}
