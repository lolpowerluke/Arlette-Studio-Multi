import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteBuggy, getBuggies } from "@/api";
import type { Buggy } from "@/api/types";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import FilterPanel from "@/components/FilterPanel";
import PageHeading from "@/components/PageHeading";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { matchesListFilters } from "@/lib/filters";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** "Overzicht Buggy's": BuggyCardAdm grid + admin panel. */
export default function AdminBuggies() {
  const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();
  const filtersKey = JSON.stringify(filters);

  const { data: fetched, error, loading, retry } = useApi(
    () => getBuggies(filters),
    [filtersKey],
  );
  const buggies = fetched?.filter((b) => matchesListFilters(b, filters)) ?? null;
  const { data: allBuggies, retry: retryAll } = useApi(() => getBuggies(), []);

  // Own state: the URL value is trimmed, which would eat spaces while typing.
  const [search, setSearch] = useState(filters.q ?? "");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const remove = async (buggy: Buggy): Promise<void> => {
    if (!window.confirm(`Buggy "${buggy.name}" verwijderen?`)) return;
    setDeleteError(null);
    try {
      await deleteBuggy(buggy.id);
      retry();
      retryAll();
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  };

  return (
    <main>
      <Container>
        <PageHeading title="Overzicht Buggy’s" backTo="/admin" />

        <div className={s.layout}>
          <aside className={s.panel}>
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onToggleValue={toggleValue}
              onReset={() => {
                setSearch("");
                resetFilters();
              }}
              buggies={allBuggies}
              role="admin"
              title="Admin Panel"
              showRepairDetail
            />
          </aside>

          <section className={s.results}>
            <h2>Bestaande Buggy&rsquo;s</h2>
            <input
              className={s.search}
              type="search"
              aria-label="Buggy's opzoeken"
              placeholder="Buggy's Opzoeken"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setFilters({ q: e.target.value.trim() || undefined });
              }}
            />
            <Link className={`addTile ${s.add}`} to="/admin/buggies/nieuw" aria-label="Nieuwe buggy toevoegen">
              +
            </Link>

            {deleteError && (
              <p className={s.message} role="alert">
                {deleteError}
              </p>
            )}
            {loading && <p className={s.message}>Laden…</p>}
            {error && (
              <p className={s.message} role="alert">
                {error}
              </p>
            )}
            {buggies && buggies.length === 0 && (
              <p className={s.message}>{allBuggies?.length ? "Geen buggy's gevonden." : "Nog geen buggy's."}</p>
            )}
            {buggies && buggies.length > 0 && (
              <div className="rowList">
                {buggies.map((buggy) => (
                  <BuggyCardAdmin key={buggy.id} buggy={buggy} onDelete={() => void remove(buggy)} />
                ))}
              </div>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
