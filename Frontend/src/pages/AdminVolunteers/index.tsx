import { useState } from "react";
import { Outlet } from "react-router-dom";
import { deleteVolunteer, getStaffAccounts, getVolunteers } from "@/api";
import type { StaffAccount, StaffRole, Volunteer } from "@/api/types";
import AdminList from "@/components/AdminList";
import AdminRow from "@/components/AdminRow";
import Avatar from "@/components/Avatar";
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

const STAFF_SECTIONS: { role: StaffRole; title: string; empty: string }[] = [
  { role: "admin", title: "Admins", empty: "Nog geen admins." },
  { role: "technieker", title: "Techniekers", empty: "Nog geen techniekers." },
];

/**
 * "Overzicht Accounts" (admin only): admins, techniekers and vrijwilligers.
 * Admin and technieker accounts can be created here but not yet changed or deleted (see TASKS.md).
 */
export default function AdminVolunteers() {
  const volunteers = useApi(() => getVolunteers(), []);
  const staff = useApi(() => getStaffAccounts(), []);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const reload = (): void => {
    volunteers.retry();
    staff.retry();
  };

  const remove = async (volunteer: Volunteer): Promise<void> => {
    if (!window.confirm(`Account van ${volunteer.firstName} ${volunteer.lastName} verwijderen?`)) return;
    setDeleteError(null);
    try {
      await deleteVolunteer(volunteer.id);
      volunteers.retry();
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  };

  const ofRole = (role: StaffRole): StaffAccount[] | undefined => staff.data?.filter((a) => a.role === role);

  return (
    <main>
      <Container>
        <PageHeading title="Overzicht Accounts" backTo="/admin" />

        <AdminList
          className={s.list}
          title="Vrijwilligers"
          addTo="/admin/vrijwilligers/nieuw"
          addLabel="Account aanmaken"
          loading={volunteers.loading}
          error={volunteers.error ?? deleteError}
          emptyText={volunteers.data?.length === 0 ? "Nog geen vrijwilligers." : null}
        >
          {volunteers.data?.map((volunteer) => (
            <VolunteerCard key={volunteer.id} volunteer={volunteer} onDelete={() => void remove(volunteer)} />
          ))}
        </AdminList>

        {STAFF_SECTIONS.map(({ role, title, empty }) => (
          <AdminList
            key={role}
            className={s.list}
            title={title}
            loading={staff.loading}
            error={staff.error}
            emptyText={ofRole(role)?.length === 0 ? empty : null}
          >
            {ofRole(role)?.map((account) => (
              <AdminRow
                key={account.id}
                media={<Avatar className={s.avatar} src={null} />}
                title={`${account.firstName} ${account.lastName}`}
              >
                <p>E-mailadres: {account.email}</p>
              </AdminRow>
            ))}
          </AdminList>
        ))}

        <Outlet context={{ volunteers: volunteers.data, reload } satisfies AccountsContext} />
      </Container>
    </main>
  );
}
