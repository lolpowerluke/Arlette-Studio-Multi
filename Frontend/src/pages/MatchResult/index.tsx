import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { match } from "@/api";
import BuggyCard from "@/components/BuggyCard";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

export default function MatchResult() {
  const [params] = useSearchParams();
  const needs = useMemo(
    () => (params.get("needs")?.split(",").filter(Boolean) ?? []),
    [params],
  );
  const needsKey = needs.join(",");

  const { data, error, loading } = useApi(() => match(needs), [needsKey]);

  return (
    <main>
      <Container>
        <BackButton to="/noden" label="Terug naar mijn noden" />
        <h1>Uw persoonlijke match</h1>

        {error && <p role="alert">{error}</p>}
        {loading && <p>Match zoeken…</p>}

        {data && !data.match && (
          <p className={s.empty}>
            We vonden helaas geen buggy die past bij je noden. Pas je selectie gerust aan.
          </p>
        )}

        {data?.match && (
          <>
            <div className={s.matchRow}>
              <BuggyCard buggy={data.match} />
            </div>

            {data.alsoSee.length > 0 && (
              <section className={s.also} aria-label="Bekijk ook">
                <h2>Bekijk ook</h2>
                <div className="cardGrid">
                  {data.alsoSee.map((buggy) => <BuggyCard key={buggy.id} buggy={buggy} />)}
                </div>
              </section>
            )}
          </>
        )}
      </Container>
    </main>
  );
}
