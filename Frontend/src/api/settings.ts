import { api } from "./client";
import type { BelowMinimumBuggy, RentalOverTerm, Settings } from "./types";

export function getSettings(): Promise<Settings> {
  return api<Settings>("/api/settings");
}

export function updateSettings(settings: Settings): Promise<Settings> {
  return api<Settings>("/api/settings", { method: "PUT", json: settings });
}

export function getRentalsOverTerm(days: number): Promise<RentalOverTerm[]> {
  return api<RentalOverTerm[]>(`/api/settings/rentals-over-term?days=${days}`);
}

/** The admin confirms the minimum price is still right (yearly check). */
export function confirmMinimumPrice(): Promise<Settings> {
  return api<Settings>("/api/settings/minimum-price/checked", { method: "POST" });
}

export function getBuggiesBelowMinimum(price: number): Promise<BelowMinimumBuggy[]> {
  return api<BelowMinimumBuggy[]>(`/api/settings/below-minimum-price?price=${price}`);
}
