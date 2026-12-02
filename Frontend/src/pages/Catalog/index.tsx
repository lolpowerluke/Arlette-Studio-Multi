import { useEffect, useState } from "react";
import { getBuggies } from "@/api";
import type { Buggy } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import BuggyCard from "@/components/BuggyCard";
import BuggyCardAdmin from "@/components/BuggyCardAdmin";
import Byb from "@/components/Byb";
import s from "./style.module.css";

// Interim listing so the phase 1 cards are checkable in dev.
// Phase 2 replaces this with the full catalogue (CTA banner, FilterPanel, URL state).
export default function Catalog() {
    const { user } = useAuth();
    const [buggies, setBuggies] = useState<Buggy[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        // Contract: includeLent defaults to false for vrijwilliger; admin sees all.
        getBuggies(user?.role === "vrijwilliger" ? { includeLent: false } : {})
            .then((list) => { if (!cancelled) setBuggies(list); })
            .catch((err: unknown) => {
                if (cancelled) return;
                setError(err instanceof Error ? err.message : "Er ging iets mis.");
                setBuggies([]);
            });
        return () => { cancelled = true; };
    }, [user?.role]);

    return (
        <>
            <header>
                <Byb />
            </header>

            <main className="catalog">
                {error && <p className={s.message} role="alert">{error}</p>}
                {!error && buggies === null && <p className={s.message}>Buggy's laden…</p>}
                {buggies !== null && buggies.length === 0 && (
                    <p className={s.message}>Nog geen buggy's.</p>
                )}
                {buggies !== null && buggies.length > 0 && (
                    user?.role === "admin"
                        ? (
                            <div className={s.grid}>
                                {buggies.map((buggy) => <BuggyCardAdmin key={buggy.id} buggy={buggy} />)}
                            </div>
                        )
                        : (
                            <div className={s.grid}>
                                {buggies.map((buggy) => <BuggyCard key={buggy.id} buggy={buggy} />)}
                            </div>
                        )
                )}
            </main>
        </>
    );
}
