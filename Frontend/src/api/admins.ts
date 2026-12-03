import { api } from "./client";
import type { Admin, AdminInput } from "./types";

export function createAdmin(input: AdminInput): Promise<Admin> {
  return api<Admin>("/api/admins", { method: "POST", json: input });
}
