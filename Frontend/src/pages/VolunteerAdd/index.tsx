import { useOutletContext } from "react-router-dom";
import type { AccountsContext } from "@/pages/AdminVolunteers";
import AccountForm from "@/components/AccountForm";

/** "Account aanmaken" dialog over the overview. */
export default function VolunteerAdd() {
  const { reload } = useOutletContext<AccountsContext>();
  return <AccountForm onSaved={reload} />;
}
