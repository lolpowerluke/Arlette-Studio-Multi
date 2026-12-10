import { api } from "./client";
import type { Rental, RentalRequest, RentalStatus, StaffRental } from "./types";

export function createRental(request: RentalRequest): Promise<Rental> {
  return api<Rental>("/api/rentals", { method: "POST", json: request });
}

/** Werkplaats list (admin, technieker). Default: every rental still running. */
export function getStaffRentals(statuses: RentalStatus[] = []): Promise<StaffRental[]> {
  const qs = statuses.length ? `?status=${statuses.join(",")}` : "";
  return api<StaffRental[]>(`/api/rentals${qs}`);
}

/** One step forward (klaar, opgehaald, terug), or geannuleerd (admin, before pickup). */
export function setRentalStatus(id: number, status: RentalStatus): Promise<StaffRental> {
  return api<StaffRental>(`/api/rentals/${id}/status`, { method: "PATCH", json: { status } });
}
