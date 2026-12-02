import { api } from "./client";
import type { Rental, RentalRequest } from "./types";

export function createRental(request: RentalRequest): Promise<Rental> {
  return api<Rental>("/api/rentals", { method: "POST", json: request });
}
