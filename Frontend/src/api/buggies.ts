import { api } from "./client";
import type { Brand, Buggy, BuggyColor, BuggyInput, BuggyStatus, BuggyTypeEntry, FeatureId, InspectionInput } from "./types";

/** Query params of GET /api/buggies — all optional, combinable. */
export interface BuggyFilters {
  q?: string;
  status?: BuggyStatus[];      // repeatable `status` param
  features?: FeatureId[];      // sent comma separated
  zone?: string;
  includeLent?: boolean;       // ignored by the backend: lent out buggies are never listed in the catalogue
  all?: boolean;               // admin only: every status (admin buggy list)
  isNew?: boolean;
  // Not sent: the backend has no query params for these. Applied in the
  // browser with matchesListFilters (lib/filters).
  brands?: string[];           // Buggy.brand
  colors?: (BuggyColor | "geen")[]; // "geen": no colour set (admin only)
  parts?: string[];            // PART_OPTIONS ids ("Onderdeel")
  types?: string[];            // TYPE_OPTIONS ids
  children?: string[];         // CHILDREN_OPTIONS ids ("Aantal kinderen")
  ages?: string[];             // AGE_OPTIONS ids ("Leeftijd van het kind")
}

export function getBuggies(filters: BuggyFilters = {}): Promise<Buggy[]> {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const status of filters.status ?? []) params.append("status", status);
  if (filters.features?.length) params.set("features", filters.features.join(","));
  if (filters.zone) params.set("zone", filters.zone);
  if (filters.includeLent !== undefined) params.set("includeLent", String(filters.includeLent));
  if (filters.all) params.set("all", "true");
  if (filters.isNew !== undefined) params.set("isNew", String(filters.isNew));
  const qs = params.toString();
  return api<Buggy[]>(`/api/buggies${qs ? `?${qs}` : ""}`);
}

export function getBuggy(id: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}`);
}

export function getRelatedBuggies(id: number): Promise<Buggy[]> {
  return api<Buggy[]>(`/api/buggies/${id}/related`);
}

/** "Past met": the buggies this one fits with (visible to the current user). */
export function getCompatibleBuggies(id: number): Promise<Buggy[]> {
  return api<Buggy[]>(`/api/buggies/${id}/compatible`);
}

export function getBrands(): Promise<Brand[]> {
  return api<Brand[]>("/api/brands");
}

export function createBrand(name: string): Promise<Brand> {
  return api<Brand>("/api/brands", { method: "POST", json: { name } });
}

export function renameBrand(id: number, name: string): Promise<Brand> {
  return api<Brand>(`/api/brands/${id}`, { method: "PUT", json: { name } });
}

export function deleteBrand(id: number): Promise<void> {
  return api<void>(`/api/brands/${id}`, { method: "DELETE" });
}

export function createBuggy(input: BuggyInput): Promise<Buggy> {
  return api<Buggy>("/api/buggies", { method: "POST", json: input });
}

export function updateBuggy(id: number, input: BuggyInput): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}`, { method: "PUT", json: input });
}

/** Quick status change from the dashboard's repair list (admin, technieker). */
export function setBuggyStatus(id: number, status: BuggyStatus): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/status`, { method: "PATCH", json: { status } });
}

/** Werkplaats: what a returned buggy still needs (te_inspecteren → beschikbaar, te_herstellen or af_te_schrijven). */
export function inspectBuggy(id: number, input: InspectionInput): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/inspection`, { method: "POST", json: input });
}

/** Werkplaats: repair and/or cleaning done; once both are done the buggy is beschikbaar. */
export function finishMaintenance(id: number, done: { repaired?: true; cleaned?: true }): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/maintenance`, { method: "PATCH", json: done });
}

/** Technieker or admin: propose scrapping; only an admin scraps. */
export function proposeScrap(id: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/scrap-proposal`, { method: "POST" });
}

/** Admin: keep the buggy after all (back to te_herstellen). */
export function rejectScrap(id: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/scrap-proposal`, { method: "DELETE" });
}

/** Admin: scrap; the buggy is deleted SCRAPPED_RETENTION_DAYS later. */
export function scrapBuggy(id: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/scrap`, { method: "POST" });
}

/** Admin: undo a scrap before the buggy is deleted. */
export function unscrapBuggy(id: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/scrap`, { method: "DELETE" });
}

export function getBuggyTypes(): Promise<BuggyTypeEntry[]> {
  return api<BuggyTypeEntry[]>("/api/buggy-types");
}

export function deleteBuggy(id: number): Promise<void> {
  return api<void>(`/api/buggies/${id}`, { method: "DELETE" });
}

export function uploadBuggyImage(id: number, file: File): Promise<Buggy> {
  const form = new FormData();
  form.append("image", file);
  return api<Buggy>(`/api/buggies/${id}/images`, { method: "POST", body: form });
}

export function deleteBuggyImage(id: number, index: number): Promise<Buggy> {
  return api<Buggy>(`/api/buggies/${id}/images/${index}`, { method: "DELETE" });
}
