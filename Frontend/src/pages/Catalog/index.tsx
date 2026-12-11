import { getBuggies } from "@/api";
import type { BuggyFilters } from "@/api/buggies";
import BuggyCard from "@/components/BuggyCard";
import FilterPanel from "@/components/FilterPanel";
import Container from "@/components/Container";
import ErrorText from "@/components/ErrorText";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import { matchesListFilters } from "@/lib/filters";
import s from "./style.module.css";

export default function Catalog() {
    const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters("catalogus");

    // Same page for every role: the backend only lists available buggies here.
    const effectiveFilters: BuggyFilters = filters;
    const filtersKey = JSON.stringify(effectiveFilters);

    const { data: fetched, error, loading } = useApi(
        () => getBuggies(effectiveFilters),
        [filtersKey],
    );
    const buggies = fetched?.filter((b) => matchesListFilters(b, filters)) ?? null;
    // Unfiltered: feeds the filter options and counts.
    const { data: allBuggies } = useApi(() => getBuggies(), []);

    // The page's <main> comes from AppShell (App.tsx)
    return (
                <Container>
                    <h1 className="visuallyHidden">Catalogus</h1>
                    <div className={s.layout}>
                        <FilterPanel
                            filters={filters}
                            onChange={setFilters}
                            onToggleValue={toggleValue}
                            onReset={resetFilters}
                            buggies={allBuggies}
                            role="vrijwilliger"
                        />

                        <section className={s.results} aria-label="Buggy’s">
                            <ErrorText className={s.message}>{error}</ErrorText>
                            {loading && <p className={s.message} role="status">Buggy’s laden…</p>}
                            {buggies !== null && buggies.length === 0 && (
                                <p className={s.message}>
                                    {allBuggies?.length
                                        ? "Geen buggy’s gevonden. Pas de filters of zoekterm aan."
                                        : "Nog geen buggy’s."}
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
    );
}
