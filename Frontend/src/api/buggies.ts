import { api, apiUrl } from "./client";
import type { Brand, Buggy, BuggyFeature, BuggyInput, BuggyStatus } from "./types";

/** Query params of GET /api/buggies — all optional, combinable. */
export interface BuggyFilters {
  q?: string;
  status?: BuggyStatus[];      // repeatable `status` param
  features?: BuggyFeature[];   // sent comma separated
  zone?: string;
  includeLent?: boolean;       // default false for vrijwilliger, ignored for admin
  isNew?: boolean;
}

export function getBuggies(filters: BuggyFilters = {}): Promise<Buggy[]> {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const status of filters.status ?? []) params.append("status", status);
  if (filters.features?.length) params.set("features", filters.features.join(","));
  if (filters.zone) params.set("zone", filters.zone);
  if (filters.includeLent !== undefined) params.set("includeLent", String(filters.includeLent));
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

/** GET /api/buggies/:id/passport returns a printable HTML page — open it in a new tab. */
export function getBuggyPassportUrl(id: number): string {
  return apiUrl(`/api/buggies/${id}/passport`);
}
