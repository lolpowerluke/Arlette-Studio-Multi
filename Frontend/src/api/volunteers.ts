import { api } from "./client";
import type { Volunteer, VolunteerInput } from "./types";

export function getVolunteers(): Promise<Volunteer[]> {
  return api<Volunteer[]>("/api/volunteers");
}

export function createVolunteer(input: VolunteerInput): Promise<Volunteer> {
  return api<Volunteer>("/api/volunteers", { method: "POST", json: input });
}

export function updateVolunteer(id: number, input: VolunteerInput): Promise<Volunteer> {
  return api<Volunteer>(`/api/volunteers/${id}`, { method: "PUT", json: input });
}

export function deleteVolunteer(id: number): Promise<void> {
  return api<void>(`/api/volunteers/${id}`, { method: "DELETE" });
}

export function uploadVolunteerPhoto(id: number, file: File): Promise<Volunteer> {
  const form = new FormData();
  form.append("image", file);
  return api<Volunteer>(`/api/volunteers/${id}/photo`, { method: "POST", body: form });
}
