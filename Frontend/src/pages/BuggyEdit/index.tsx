import { useParams } from "react-router-dom";
import { getBuggies, getBuggy } from "@/api";
import BackButton from "@/components/BackButton";
import BuggyForm from "@/components/BuggyForm";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

/** EditBuggy — BuggyForm in edit mode, prefilled with the loaded buggy. */
export default function BuggyEdit() {
  const { id } = useParams();
  const buggyId = Number(id);

  const { data: buggy, error, loading } = useApi(
    () => getBuggy(buggyId),
    [buggyId],
  );
  const { data: allBuggies } = useApi(() => getBuggies(), []);

  if (loading || !buggy) {
    return (
      <main>
        <Container>
          <BackButton to="/admin/buggies" label="Terug naar overzicht" />
          <p className={s.message} role={error ? "alert" : undefined}>
            {error ?? "Buggy laden…"}
          </p>
        </Container>
      </main>
    );
  }

  return <BuggyForm mode="edit" buggy={buggy} allBuggies={allBuggies ?? []} />;
}
