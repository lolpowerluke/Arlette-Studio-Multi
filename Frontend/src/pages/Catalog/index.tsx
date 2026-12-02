import { getBuggies } from "@/api";
import { useAuth } from "@/context/AuthContext";
import BuggyCard from "@/components/BuggyCard";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import Byb from "@/components/Byb";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

// Interim listing so the phase 1 cards are checkable in dev.
// Phase 2 replaces this with the full catalogue (CTA banner, FilterPanel, URL state).
export default function Catalog() {
    const { user } = useAuth();
    // Contract: includeLent defaults to false for vrijwilliger; admin sees all.
    const { data: buggies, error, loading } = useApi(
        () => getBuggies(user?.role === "vrijwilliger" ? { includeLent: false } : {}),
        [user?.role],
    );

    return (
        <>
            <header>
                <Byb />
            </header>

            <main className={s.main}>
                {error && <p className={s.message} role="alert">{error}</p>}
                {loading && <p className={s.message}>Buggy's laden…</p>}
                {buggies !== null && buggies.length === 0 && (
                    <p className={s.message}>Nog geen buggy's.</p>
                )}
                {buggies !== null && buggies.length > 0 && (
                    <div className={s.grid}>
                        {buggies.map((buggy) =>
                            user?.role === "admin"
                                ? <BuggyCardAdmin key={buggy.id} buggy={buggy} />
                                : <BuggyCard key={buggy.id} buggy={buggy} />,
                        )}
                    </div>
                )}
            </main>
        </>
    );
}
