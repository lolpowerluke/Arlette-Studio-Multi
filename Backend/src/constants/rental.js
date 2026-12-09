// Rental period limits for an order item, in months.
// MIN may be raised later; keep Frontend/src/lib/rental.ts in sync.
export const MIN_RENTAL_MONTHS = 1;
export const MAX_RENTAL_MONTHS = 12;

// Allowed months for one buggy: the global limits, capped by the buggy's own maxRentalMonths
export function monthRange(buggyMax) {
  const max = Math.max(MIN_RENTAL_MONTHS, Math.min(buggyMax ?? MAX_RENTAL_MONTHS, MAX_RENTAL_MONTHS));
  return { min: MIN_RENTAL_MONTHS, max };
}
