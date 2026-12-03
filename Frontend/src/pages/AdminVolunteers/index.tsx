import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { deleteVolunteer, getVolunteers } from "@/api";
import type { Volunteer } from "@/api/types";
import VolunteerCard from "@/components/VolunteerCard";
import Container from "@/components/Container";
import PageHeading from "@/components/PageHeading";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** For the add/edit dialogs rendered in the Outlet. */
export interface AccountsContext {
  volunteers: Volunteer[] | null;
  reload: () => void;
}

/** "Overzicht Vrijwilligers": list of VolunteerCards. */
export default function AdminVolunteers() {
  const { data: volunteers, error, loading, retry } = useApi(() => getVolunteers(), []);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const remove = async (volunteer: Volunteer): Promise<void> => {
    if (!window.confirm(`Account van ${volunteer.firstName} ${volunteer.lastName} verwijderen?`)) return;
    setDeleteError(null);
    try {
      await deleteVolunteer(volunteer.id);
      retry();
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  };

  return (
    <main>
      <Container>
        <PageHeading title="Overzicht Vrijwilligers" backTo="/admin" />

        <section className={s.list}>
          <h2>Bestaande Accounts</h2>
          <div className="rowList">
            <Link className="addTile" to="/admin/vrijwilligers/nieuw" aria-label="Account aanmaken">
              +
            </Link>

            {loading && <p>Laden…</p>}
            {(error ?? deleteError) && <p role="alert">{error ?? deleteError}</p>}
            {volunteers && volunteers.length === 0 && <p>Nog geen vrijwilligers.</p>}
            {volunteers?.map((volunteer) => (
              <VolunteerCard
                key={volunteer.id}
                volunteer={volunteer}
                onDelete={() => void remove(volunteer)}
              />
            ))}
          </div>
        </section>

        <Outlet context={{ volunteers, reload: retry } satisfies AccountsContext} />
      </Container>
    </main>
  );
}
