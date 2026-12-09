import { getBuggies } from "@/api";
import type { BuggyFilters } from "@/api/buggies";
import { useAuth } from "@/context/AuthContext";
import BuggyCard from "@/components/BuggyCard";
import FilterPanel from "@/components/FilterPanel";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { matchesListFilters } from "@/lib/filters";
import s from "./style.module.css";

export default function Catalog() {
    const { user } = useAuth();
    const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();

    // Contract: includeLent defaults to false for vrijwilliger; admin sees all
    // (its includeLent value, if any, is ignored by the backend).
    // Asking for "Uitgeleend" only returns something when includeLent is on.
    const effectiveFilters: BuggyFilters =
        user?.role === "vrijwilliger"
            ? {
                ...filters,
                includeLent: filters.includeLent === true || filters.status?.includes("uitgeleend") === true,
            }
            : filters;
    const filtersKey = JSON.stringify(effectiveFilters);

    const { data: fetched, error, loading } = useApi(
        () => getBuggies(effectiveFilters),
        [filtersKey],
    );
    const buggies = fetched?.filter((b) => matchesListFilters(b, filters)) ?? null;
    // Unfiltered: feeds the filter options and counts.
    const { data: allBuggies } = useApi(() => getBuggies({ includeLent: true }), []);

    return (
        <>
            <main>
                <Container>
                    <div className={s.layout}>
                        <FilterPanel
                            filters={filters}
                            onChange={setFilters}
                            onToggleValue={toggleValue}
                            onReset={resetFilters}
                            buggies={allBuggies}
                            role={user?.role ?? "vrijwilliger"}
                        />

                        <section className={s.results} aria-label="Buggy's">
                            {error && <p className={s.message} role="alert">{error}</p>}
                            {loading && <p className={s.message}>Buggy's laden…</p>}
                            {buggies !== null && buggies.length === 0 && (
                                <p className={s.message}>
                                    {allBuggies?.length
                                        ? "Geen buggy's gevonden. Pas de filters of zoekterm aan."
                                        : "Nog geen buggy's."}
                                </p>
                            )}
                            {buggies !== null && buggies.length > 0 && (
                                <div className="cardGrid">
                                    {buggies.map((buggy) => <BuggyCard key={buggy.id} buggy={buggy} />)}
                                </div>
                            )}
                        </section>
                    </div>
                </Container>
            </main>
        </>
    );
}
