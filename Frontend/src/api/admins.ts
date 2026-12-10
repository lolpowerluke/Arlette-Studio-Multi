import { api } from "./client";
import type { AdminInput, StaffAccount, User } from "./types";

export function createAdmin(input: AdminInput): Promise<User> {
  return api<User>("/api/admins", { method: "POST", json: input });
}

/** Admins and techniekers, for the account overview (admin only). */
export function getStaffAccounts(): Promise<StaffAccount[]> {
  return api<StaffAccount[]>("/api/admins");
}
