import { useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import { deleteStaffAccount, deleteVolunteer, getStaffAccounts, getVolunteers } from "@/api";
import type { Role, StaffAccount, StaffRole, Volunteer } from "@/api/types";
import AdminList from "@/components/AdminList";
import AdminRow from "@/components/AdminRow";
import Avatar from "@/components/Avatar";
import VolunteerCard from "@/components/VolunteerCard";
import Container from "@/components/Container";
import PageHeading from "@/components/PageHeading";
import SegmentedControl from "@/components/SegmentedControl";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/context/AuthContext";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** For the add/edit dialogs rendered in the Outlet. */
export interface AccountsContext {
  volunteers: Volunteer[] | null;
  staff: StaffAccount[] | null;
  reload: () => void;
}

type RoleFilter = "alle" | Role;

/** "?rol=" values; anything else shows every account. */
const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "alle", label: "Alle" },
  { value: "vrijwilliger", label: "Vrijwilligers" },
  { value: "admin", label: "Admins" },
  { value: "technieker", label: "Techniekers" },
];

const STAFF_SECTIONS: { role: StaffRole; title: string; empty: string }[] = [
  { role: "admin", title: "Admins", empty: "Nog geen admins." },
  { role: "technieker", title: "Techniekers", empty: "Nog geen techniekers." },
];

/**
 * "Overzicht Accounts" (admin only): admins, techniekers and vrijwilligers.
 * Every account can be created, changed and deleted here; an admin can't delete their own account.
 */
export default function AdminVolunteers() {
  const volunteers = useApi(() => getVolunteers(), []);
  const staff = useApi(() => getStaffAccounts(), []);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [staffError, setStaffError] = useState<string | null>(null);
  const me = useAuth().user;
  // In the URL, so the dashboard can link to one role and the filter survives the add/edit dialogs
  const [params, setParams] = useSearchParams();
  const filter = FILTERS.find((f) => f.value === params.get("rol"))?.value ?? "alle";
  const shows = (role: Role): boolean => filter === "alle" || filter === role;
  const setFilter = (value: RoleFilter): void =>
    setParams(value === "alle" ? {} : { rol: value }, { replace: true });
  // The "+" tile sits on the first list shown
  const addTo = `/admin/vrijwilligers/nieuw${filter === "alle" ? "" : `?rol=${filter}`}`;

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

  const removeStaff = async (account: StaffAccount): Promise<void> => {
    if (!window.confirm(`Account van ${account.firstName} ${account.lastName} verwijderen?`)) return;
    setStaffError(null);
    try {
      await deleteStaffAccount(account.id);
      staff.retry();
    } catch (err) {
      setStaffError(errorMessage(err));
    }
  };

  const ofRole = (role: StaffRole): StaffAccount[] | undefined => staff.data?.filter((a) => a.role === role);

  return (
    <main>
      <Container>
        <PageHeading title="Overzicht Accounts" backTo="/admin" />

        <SegmentedControl
          className={s.filter}
          aria-label="Toon accounts"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />

        {shows("vrijwilliger") && (
        <AdminList
          className={s.list}
          title="Vrijwilligers"
          addTo={addTo}
          addLabel="Account aanmaken"
          loading={volunteers.loading}
          error={volunteers.error ?? deleteError}
          emptyText={volunteers.data?.length === 0 ? "Nog geen vrijwilligers." : null}
        >
          {volunteers.data?.map((volunteer) => (
            <VolunteerCard key={volunteer.id} volunteer={volunteer} onDelete={() => void remove(volunteer)} />
          ))}
        </AdminList>
        )}

        {STAFF_SECTIONS.filter(({ role }) => shows(role)).map(({ role, title, empty }) => (
          <AdminList
            key={role}
            className={s.list}
            title={title}
            addTo={filter === role ? addTo : undefined}
            addLabel="Account aanmaken"
            loading={staff.loading}
            error={staff.error ?? staffError}
            emptyText={ofRole(role)?.length === 0 ? empty : null}
          >
            {ofRole(role)?.map((account) => (
              <AdminRow
                key={account.id}
                media={<Avatar className={s.avatar} src={null} />}
                title={`${account.firstName} ${account.lastName}`}
                editTo={`/admin/vrijwilligers/medewerker/${account.id}${params.size ? `?${params}` : ""}`}
                onDelete={account.id === me?.id ? undefined : () => void removeStaff(account)}
              >
                <p>E-mailadres: {account.email}</p>
              </AdminRow>
            ))}
          </AdminList>
        ))}

        <Outlet context={{ volunteers: volunteers.data, staff: staff.data, reload } satisfies AccountsContext} />
      </Container>
    </main>
  );
}
