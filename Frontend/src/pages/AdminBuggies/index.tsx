import { useState } from "react";
import { deleteBuggy, getBuggies } from "@/api";
import type { Buggy } from "@/api/types";
import AdminList from "@/components/AdminList";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import FilterPanel from "@/components/FilterPanel";
import PageHeading from "@/components/PageHeading";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/context/AuthContext";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { matchesListFilters } from "@/lib/filters";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** "Overzicht Buggy's": BuggyCardAdm grid + admin panel. */
export default function AdminBuggies() {
  const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();
  const filtersKey = JSON.stringify(filters);

  const { data: fetched, error, loading, retry } = useApi(
    () => getBuggies({ ...filters, all: true }),
    [filtersKey],
  );
  const buggies = fetched?.filter((b) => matchesListFilters(b, filters)) ?? null;
  const { data: allBuggies, retry: retryAll } = useApi(() => getBuggies({ all: true }), []);

  // Own state: the URL value is trimmed, which would eat spaces while typing.
  const [search, setSearch] = useState(filters.q ?? "");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const role = useAuth().user?.role ?? "technieker";
  const isAdmin = role === "admin";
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
              role={role}
              title="Admin Panel"
              showRepairDetail
            />
          </aside>

          <AdminList
            className={s.results}
            title="Bestaande Buggy’s"
            addTo="/admin/buggies/nieuw"
            addLabel="Nieuwe buggy toevoegen"
            toolbar={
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
            }
            loading={loading}
            error={error ?? deleteError}
            emptyText={
              buggies?.length === 0 ? (allBuggies?.length ? "Geen buggy's gevonden." : "Nog geen buggy's.") : null
            }
          >
            {buggies?.map((buggy) => (
              <BuggyCardAdmin key={buggy.id} buggy={buggy} onDelete={isAdmin ? () => void remove(buggy) : undefined} />
            ))}
          </AdminList>
        </div>
      </Container>
    </main>
  );
}
