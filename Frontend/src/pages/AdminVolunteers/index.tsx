import { useState } from "react";
import { Outlet } from "react-router-dom";
import { deleteVolunteer, getVolunteers } from "@/api";
import type { Volunteer } from "@/api/types";
import AdminList from "@/components/AdminList";
import VolunteerCard from "@/components/VolunteerCard";
import Container from "@/components/Container";
import PageHeading from "@/components/PageHeading";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/context/AuthContext";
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
  // A technieker only reads the list
  const isAdmin = useAuth().user?.role === "admin";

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

        <AdminList
          className={s.list}
          title="Bestaande Accounts"
          addTo={isAdmin ? "/admin/vrijwilligers/nieuw" : undefined}
          addLabel="Account aanmaken"
          loading={loading}
          error={error ?? deleteError}
          emptyText={volunteers?.length === 0 ? "Nog geen vrijwilligers." : null}
        >
          {volunteers?.map((volunteer) => (
            <VolunteerCard
              key={volunteer.id}
              volunteer={volunteer}
              editable={isAdmin}
              onDelete={() => void remove(volunteer)}
            />
          ))}
        </AdminList>

        <Outlet context={{ volunteers, reload: retry } satisfies AccountsContext} />
      </Container>
    </main>
  );
}
