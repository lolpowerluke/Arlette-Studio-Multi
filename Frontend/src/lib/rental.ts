// Rental period and cart helpers.
import type { Settings } from "@/api/types";
import { addMonths, daysBetween, minStartDate } from "./format";

/**
 * Estimated price of one rental period.
 * TODO(pricing): placeholder (pricePerDay × days). Replace with the backend formula
 * once the client provides it, see Backend/TASKS.md "Pricing formula for a rental period".
 */
export function rentalPrice(pricePerDay: number, startDate: string, months: number) {
  const days = daysBetween(startDate, addMonths(startDate, months));
  return { days, total: Math.round(pricePerDay * days * 100) / 100 };
}

// Rental period limits. Keep Backend/src/constants/rental.js in sync.
// The period is picked in whole months; MIN may be raised later.
export const MIN_RENTAL_MONTHS = 1;
/** Used when the admin setting maxRentalDays ("Max huurtermijn") is 0 / not set. */
export const DEFAULT_MAX_RENTAL_DAYS = 365;

/**
 * Month counts a buggy can be rented for from startDate: MIN_RENTAL_MONTHS up to the buggy's
 * own maxRentalMonths, as long as the period stays within maxRentalDays (admin setting).
 */
export function rentalMonthOptions(buggyMax: number, startDate: string, maxRentalDays: number): number[] {
  const maxDays = maxRentalDays > 0 ? maxRentalDays : DEFAULT_MAX_RENTAL_DAYS;
  const months: number[] = [];
  for (let n = MIN_RENTAL_MONTHS; n <= buggyMax; n++) {
    if (daysBetween(startDate, addMonths(startDate, n)) > maxDays) break;
    months.push(n);
  }
  return months;
}

/** The allowed month count closest to the preferred one (options are consecutive); 0 when none. */
export function clampMonths(preferred: number, options: number[]): number {
  if (!options.length) return 0;
  return Math.min(Math.max(preferred, options[0]), options[options.length - 1]);
}

/** Pickable start dates: today + bufferDays up to today + maxBufferDays (0 = no upper limit). */
export function startDateRange(settings: Pick<Settings, "bufferDays" | "maxBufferDays"> | null) {
  const min = minStartDate(settings?.bufferDays ?? 0);
  const maxBuffer = settings?.maxBufferDays ?? 0;
  return { min, max: maxBuffer > 0 ? minStartDate(maxBuffer) : undefined };
}

/** Header cart badge: nothing when empty, the count up to 10, then "+10". */
export function cartBadgeLabel(count: number): string {
  if (count <= 0) return "";
  return count > 10 ? "+10" : String(count);
}

/** Rental length for a select option: "1 maand", "3 maanden", "1 jaar", "2 jaar". */
export function formatMonths(months: number): string {
  if (months % 12 === 0) return `${months / 12} jaar`;
  return months === 1 ? "1 maand" : `${months} maanden`;
}

// Same rules as the backend (Backend/src/utils/validate.js)
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9 ()/.-]{8,20}$/;

/** Client-side check of the shared contact details; keys match the API's field errors. */
export function contactErrors(c: { contactName: string; email: string; phone: string }): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!c.contactName.trim()) errors.contactName = "Naam is verplicht";
  if (!EMAIL.test(c.email.trim())) errors.email = "Ongeldig e-mailadres";
  if (!PHONE.test(c.phone.trim())) errors.phone = "Ongeldig telefoonnummer";
  return errors;
}
