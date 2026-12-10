import { api } from "./client";
import type { Babytheek, BabytheekInput } from "./types";

export function getBabytheken(): Promise<Babytheek[]> {
  return api<Babytheek[]>("/api/babytheken");
}

export function createBabytheek(input: BabytheekInput): Promise<Babytheek> {
  return api<Babytheek>("/api/babytheken", { method: "POST", json: input });
}

export function updateBabytheek(id: number, input: BabytheekInput): Promise<Babytheek> {
  return api<Babytheek>(`/api/babytheken/${id}`, { method: "PUT", json: input });
}

export function deleteBabytheek(id: number): Promise<void> {
  return api<void>(`/api/babytheken/${id}`, { method: "DELETE" });
}
