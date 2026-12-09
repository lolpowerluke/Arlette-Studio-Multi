// Rental period and cart helpers.
import { addMonths, daysBetween } from "./format";

/**
 * Estimated price of one rental period.
 * TODO(pricing): placeholder (pricePerDay × days). Replace with the backend formula
 * once the client provides it, see Backend/TASKS.md "Pricing formula for a rental period".
 */
export function rentalPrice(pricePerDay: number, startDate: string, months: number) {
  const days = daysBetween(startDate, addMonths(startDate, months));
  return { days, total: Math.round(pricePerDay * days * 100) / 100 };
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
