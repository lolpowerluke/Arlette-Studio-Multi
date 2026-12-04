import { useState, type SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { deleteBuggy, getBuggies, getSettings, updateSettings } from "@/api";
import type { Buggy, Settings } from "@/api/types";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import FilterPanel from "@/components/FilterPanel";
import FormField from "@/components/FormField";
import PageHeading from "@/components/PageHeading";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** "Overzicht Buggy's": BuggyCardAdm grid + admin panel + Globale Instellingen. */
export default function AdminBuggies() {
  const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();
  const filtersKey = JSON.stringify(filters);

  const { data: buggies, error, loading, retry } = useApi(
    () => getBuggies(filters),
    [filtersKey],
  );
  const { data: allBuggies, retry: retryAll } = useApi(() => getBuggies(), []);
  const { data: loadedSettings } = useApi<Settings>(() => getSettings(), []);

  const [bufferDays, setBufferDays] = useState<number>(0);
  const [bufferDirty, setBufferDirty] = useState(false);
  const [bufferError, setBufferError] = useState<string | null>(null);
  const [bufferSaved, setBufferSaved] = useState(false);
  const [prevLoadedSettings, setPrevLoadedSettings] = useState<Settings | null>(null);
  if (loadedSettings !== prevLoadedSettings) {
    setPrevLoadedSettings(loadedSettings);
    if (loadedSettings) setBufferDays(loadedSettings.bufferDays);
    setBufferDirty(false);
  }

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

  const saveBuffer = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setBufferError(null);
    setBufferSaved(false);
    try {
      await updateSettings({ ...(loadedSettings as Settings), bufferDays });
      setBufferDirty(false);
      setBufferSaved(true);
    } catch (err) {
      setBufferError(errorMessage(err));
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

            {loadedSettings && (
              <form className={s.settings} onSubmit={(e) => void saveBuffer(e)}>
                <h2>Globale Instellingen</h2>
                <FormField
                  label="Algemene Buffer Tijd (dagen)"
                  type="number"
                  min={0}
                  required
                  value={bufferDays}
                  onChange={(e) => {
                    setBufferDays(Number(e.target.value));
                    setBufferDirty(true);
                    setBufferSaved(false);
                  }}
                />
                {bufferError && (
                  <p className={s.message} role="alert">
                    {bufferError}
                  </p>
                )}
                {bufferSaved && !bufferError && <p className={s.saved}>Opgeslagen.</p>}
                <button className="btn" type="submit" disabled={!bufferDirty}>
                  Opslaan
                </button>
              </form>
            )}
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
