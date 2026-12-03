import { api } from "./client";
import type { AdminInput, User } from "./types";

export function createAdmin(input: AdminInput): Promise<User> {
  return api<User>("/api/admins", { method: "POST", json: input });
}
