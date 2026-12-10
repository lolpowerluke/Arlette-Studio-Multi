import { Navigate, useLocation, useOutletContext, useParams } from "react-router-dom";
import type { AccountsContext } from "@/pages/AdminVolunteers";
import AccountForm from "@/components/AccountForm";

/** "Account aanpassen" for an admin or technieker: dialog over the overview, prefilled. */
export default function StaffEdit() {
  const { id } = useParams();
  const { staff, reload } = useOutletContext<AccountsContext>();
  const { search } = useLocation();

  if (!staff) return null; // the overview shows loading and errors
  const account = staff.find((a) => a.id === Number(id));
  if (!account) return <Navigate to={`/admin/vrijwilligers${search}`} replace />;

  return <AccountForm key={account.id} staff={account} onSaved={reload} />;
}
