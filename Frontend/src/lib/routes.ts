import type { Role } from "@/api/types";

/** Landing route per role after login (App.tsx HomeRedirect + RequireRole). */
export const ROLE_HOME: Record<Role, string> = {
  admin: "/admin",
  technieker: "/admin",
  vrijwilliger: "/catalogus",
};
