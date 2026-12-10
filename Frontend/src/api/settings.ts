import { api } from "./client";
import type { BelowMinimumBuggy, Settings } from "./types";

export function getSettings(): Promise<Settings> {
  return api<Settings>("/api/settings");
}

export function updateSettings(settings: Settings): Promise<Settings> {
  return api<Settings>("/api/settings", { method: "PUT", json: settings });
}

export function getBuggiesBelowMinimum(price: number): Promise<BelowMinimumBuggy[]> {
  return api<BelowMinimumBuggy[]>(`/api/settings/below-minimum-price?price=${price}`);
}
