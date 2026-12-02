import { api } from "./client";
import type { LoginBody, User } from "./types";

export function login(body: LoginBody): Promise<User> {
  return api<User>("/api/login", { method: "POST", json: body });
}

export function logout(): Promise<void> {
  return api<void>("/api/logout", { method: "POST" });
}

export function getMe(options: { signal?: AbortSignal } = {}): Promise<User> {
  return api<User>("/api/me", options);
}
