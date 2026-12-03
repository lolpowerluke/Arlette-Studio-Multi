import { useParams } from "react-router-dom";
import { getVolunteers } from "@/api";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import VolunteerForm from "@/components/VolunteerForm";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

/** "Account aanpassen" — VolunteerForm in edit mode, prefilled. */
export default function VolunteerEdit() {
  const { id } = useParams();
  const volunteerId = Number(id);

  const { data: volunteers, error, loading } = useApi(() => getVolunteers(), []);
  const volunteer = volunteers?.find((v) => v.id === volunteerId);

  if (loading || !volunteer) {
    return (
      <main>
        <Container>
          <BackButton to="/admin/vrijwilligers" label="Terug naar overzicht" />
          <p className={s.message} role={error ? "alert" : undefined}>
            {error ?? (loading ? "Vrijwilliger laden…" : "Vrijwilliger niet gevonden.")}
          </p>
        </Container>
      </main>
    );
  }

  return <VolunteerForm mode="edit" volunteer={volunteer} />;
}
