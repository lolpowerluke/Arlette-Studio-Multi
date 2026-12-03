import { useState, type SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { getBuggies, getSettings, updateSettings } from "@/api";
import type { Settings } from "@/api/types";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import FilterPanel from "@/components/FilterPanel";
import FormField from "@/components/FormField";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** "Overzicht Buggy's": BuggyCardAdm grid + admin panel + Globale Instellingen. */
export default function AdminBuggies() {
  const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();
  const filtersKey = JSON.stringify(filters);

  const { data: buggies, error, loading } = useApi(
    () => getBuggies(filters),
    [filtersKey],
  );
  const { data: loadedSettings } = useApi<Settings>(() => getSettings(), []);

  const [bufferDays, setBufferDays] = useState<number>(15);
  const [bufferDirty, setBufferDirty] = useState(false);
  const [bufferError, setBufferError] = useState<string | null>(null);
  const [bufferSaved, setBufferSaved] = useState(false);
  const [prevLoadedSettings, setPrevLoadedSettings] = useState<Settings | null>(null);
  if (loadedSettings !== prevLoadedSettings) {
    setPrevLoadedSettings(loadedSettings);
    if (loadedSettings) setBufferDays(loadedSettings.bufferDays);
    setBufferDirty(false);
  }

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
        <header className={s.header}>
          <h1>Overzicht Buggy&rsquo;s</h1>
          <Link className="btn" to="/admin/buggies/nieuw">
            Nieuwe buggy toevoegen
          </Link>
        </header>

        <div className={s.layout}>
          <aside className={s.panel}>
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onToggleValue={toggleValue}
              onReset={resetFilters}
            />

            {loadedSettings && (
              <form className={`card ${s.settings}`} onSubmit={(e) => void saveBuffer(e)}>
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
            {loading && <p className={s.message}>Laden…</p>}
            {error && (
              <p className={s.message} role="alert">
                {error}
              </p>
            )}
            {buggies && buggies.length === 0 && (
              <p className={s.message}>Nog geen buggy&rsquo;s.</p>
            )}
            {buggies && buggies.length > 0 && (
              <div className="cardGrid">
                {buggies.map((buggy) => (
                  <BuggyCardAdmin key={buggy.id} buggy={buggy} />
                ))}
              </div>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
