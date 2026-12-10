import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import type { Role } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/routes";

interface Props {
  /** Allowed role(s). Omit to allow any logged-in user (vrijwilliger flow pages). */
  role?: Role | Role[];
  children?: ReactNode;
}

export default function RequireRole({ role, children }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();
  // Pass the parent's outlet context through, so a guard can sit between a page and its dialogs
  const context = useOutletContext();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && ![role].flat().includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return children ?? <Outlet context={context} />;
}
