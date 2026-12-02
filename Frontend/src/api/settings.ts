import { api } from "./client";
import type { Settings } from "./types";

export function getSettings(): Promise<Settings> {
  return api<Settings>("/api/settings");
}

export function updateSettings(settings: Settings): Promise<Settings> {
  return api<Settings>("/api/settings", { method: "PUT", json: settings });
}
