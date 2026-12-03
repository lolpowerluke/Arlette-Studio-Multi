import { getBuggies } from "@/api";
import type { BuggyFilters } from "@/api/buggies";
import { useAuth } from "@/context/AuthContext";
import BuggyCard from "@/components/BuggyCard";
import CtaBanner from "@/components/CtaBanner";
import FilterPanel from "@/components/FilterPanel";
import Byb from "@/components/Byb";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { useBuggyFilters } from "@/hooks/useBuggyFilters";
import s from "./style.module.css";

export default function Catalog() {
    const { user } = useAuth();
    const { filters, setFilters, toggleValue, resetFilters } = useBuggyFilters();

    // Contract: includeLent defaults to false for vrijwilliger; admin sees all
    // (its includeLent value, if any, is ignored by the backend).
    const effectiveFilters: BuggyFilters =
        user?.role === "vrijwilliger" ? { includeLent: false, ...filters } : filters;
    const filtersKey = JSON.stringify(effectiveFilters);

    const { data: buggies, error, loading } = useApi(
        () => getBuggies(effectiveFilters),
        [filtersKey],
    );

    return (
        <>
            <header>
                <Byb />
            </header>

            <main>
                <Container>
                    <div className={s.layout}>
                        <FilterPanel
                            filters={filters}
                            onChange={setFilters}
                            onToggleValue={toggleValue}
                            onReset={resetFilters}
                        />

                        <section className={s.results} aria-label="Buggy's">
                            {error && <p className={s.message} role="alert">{error}</p>}
                            {loading && <p className={s.message}>Buggy's laden…</p>}
                            {buggies !== null && buggies.length === 0 && (
                                <p className={s.message}>Nog geen buggy's.</p>
                            )}
                            {buggies !== null && buggies.length > 0 && (
                                <div className="cardGrid">
                                    {buggies.map((buggy) => <BuggyCard key={buggy.id} buggy={buggy} />)}
                                </div>
                            )}
                        </section>
                    </div>

                    <CtaBanner />
                </Container>
            </main>
        </>
    );
}
