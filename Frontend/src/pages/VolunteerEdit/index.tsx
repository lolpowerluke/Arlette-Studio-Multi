import { Navigate, useLocation, useOutletContext, useParams } from "react-router-dom";
import type { AccountsContext } from "@/pages/AdminVolunteers";
import AccountForm from "@/components/AccountForm";

/** "Account aanpassen" dialog over the overview, prefilled. */
export default function VolunteerEdit() {
  const { id } = useParams();
  const { volunteers, reload } = useOutletContext<AccountsContext>();
  const { search } = useLocation();

  if (!volunteers) return null; // the overview shows loading and errors
  const volunteer = volunteers.find((v) => v.id === Number(id));
  if (!volunteer) return <Navigate to={`/admin/vrijwilligers${search}`} replace />;

  return <AccountForm key={volunteer.id} volunteer={volunteer} onSaved={reload} />;
}
