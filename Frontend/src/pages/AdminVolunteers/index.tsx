import { Link } from "react-router-dom";
import { getVolunteers } from "@/api";
import VolunteerCard from "@/components/VolunteerCard";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

/** "Overzicht Vrijwilligers": VolunteerCard grid. */
export default function AdminVolunteers() {
  const { data: volunteers, error, loading } = useApi(() => getVolunteers(), []);

  return (
    <main>
      <Container>
        <header className={s.header}>
          <h1>Overzicht Vrijwilligers</h1>
          <Link className="btn" to="/admin/vrijwilligers/nieuw">
            Account aanmaken
          </Link>
        </header>

        {loading && <p className={s.message}>Laden…</p>}
        {error && (
          <p className={s.message} role="alert">
            {error}
          </p>
        )}
        {volunteers && volunteers.length === 0 && (
          <p className={s.message}>Nog geen vrijwilligers.</p>
        )}
        {volunteers && volunteers.length > 0 && (
          <div className="cardGrid">
            {volunteers.map((volunteer) => (
              <VolunteerCard key={volunteer.id} volunteer={volunteer} />
            ))}
          </div>
        )}
      </Container>
    </main>
  );
}
