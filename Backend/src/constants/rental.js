import { addMonths, daysBetween } from '../utils/dates.js';

// Rental period limits for an order item. Keep Frontend/src/lib/rental.ts in sync.
// The period is picked in whole months; MIN may be raised later.
export const MIN_RENTAL_MONTHS = 1;
/**
 * Month counts allowed for one buggy from startDate: MIN_RENTAL_MONTHS up to the buggy's own
 * maxRentalMonths, as long as the period stays within maxRentalDays ("Max huurtermijn", as stored).
 */
export function allowedMonths(startDate, buggyMax, maxRentalDays) {
  const months = [];
  for (let n = MIN_RENTAL_MONTHS; n <= (buggyMax ?? 0); n++) {
    if (daysBetween(startDate, addMonths(startDate, n)) > maxRentalDays) break;
    months.push(n);
  }
  return months;
}
