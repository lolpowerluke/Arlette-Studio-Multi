import { api } from "./client";
import type { AdminInput, StaffAccount, StaffAccountInput, User } from "./types";

export function createAdmin(input: AdminInput): Promise<User> {
  return api<User>("/api/admins", { method: "POST", json: input });
}

/** Admins and techniekers, for the account overview (admin only). */
export function getStaffAccounts(): Promise<StaffAccount[]> {
  return api<StaffAccount[]>("/api/admins");
}

/** 409 for your own role change or an email that is taken. */
export function updateStaffAccount(id: number, input: StaffAccountInput): Promise<StaffAccount> {
  return api<StaffAccount>(`/api/admins/${id}`, { method: "PUT", json: input });
}

/** 409 for your own account. */
export function deleteStaffAccount(id: number): Promise<void> {
  return api<void>(`/api/admins/${id}`, { method: "DELETE" });
}
