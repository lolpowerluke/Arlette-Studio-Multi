import { ApiError } from "@/api/client";
import type { Rental, RentalRequest } from "@/api/types";
import { mockSettings } from "./data";

const sleep = (ms = 150): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

let nextRentalId = 1;

export async function createRental(request: RentalRequest): Promise<Rental> {
  await sleep();

  const start = new Date(`${request.startDate}T00:00:00`);
  const min = new Date();
  min.setHours(0, 0, 0, 0);
  min.setDate(min.getDate() + mockSettings.bufferDays);

  if (Number.isNaN(start.getTime()) || start < min) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Ongeldige startdatum.",
      {
        startDate:
          `Kies een datum vanaf ${min.toISOString().slice(0, 10)} ` +
          `(buffer van ${mockSettings.bufferDays} dagen).`,
      },
    );
  }

  return { id: nextRentalId++, ...request };
}
