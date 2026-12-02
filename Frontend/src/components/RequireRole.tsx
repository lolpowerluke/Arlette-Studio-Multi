import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { Role } from "@/api/types";
import { useAuth } from "@/context/AuthContext";
import { ROLE_HOME } from "@/lib/routes";

interface Props {
  /** Required role. Omit to allow any logged-in user (vrijwilliger flow pages). */
  role?: Role;
  children?: ReactNode;
}

export default function RequireRole({ role, children }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return children ?? <Outlet />;
}
