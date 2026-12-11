import { addMonths, daysBetween } from '../utils/dates.js';

// One rental = one buggy for one family. It moves forward one step at a time:
// gereserveerd → klaar (prepped) → opgehaald → terug (back, buggy to inspect) → afgerond (buggy released or scrapped).
// An admin can cancel it (geannuleerd) before pickup.
export const RENTAL_STATUSES = ['gereserveerd', 'klaar', 'opgehaald', 'terug', 'afgerond', 'geannuleerd'];
export const NEXT_RENTAL_STATUS = { gereserveerd: 'klaar', klaar: 'opgehaald', opgehaald: 'terug' };
export const CANCELLABLE_RENTAL_STATUSES = ['gereserveerd', 'klaar'];

// Rental period limits for an order item. Keep Frontend/src/lib/rental.ts in sync.
// The period is picked in whole months; MIN may be raised later.
export const MIN_RENTAL_MONTHS = 1;
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

// Days from a to b without 29 February, so 12 months is always 365 days ("Max huurtermijn" 365 = 1 year)
export function rentalLength(a, b) {
  let leapDays = 0;
  for (let y = Number(a.slice(0, 4)); y <= Number(b.slice(0, 4)); y++) {
    const leapDay = `${y}-02-29`;
    if (isLeap(y) && leapDay >= a && leapDay < b) leapDays++;
  }
  return daysBetween(a, b) - leapDays;
}

/**
 * Price of one rental period, in euros: pricePerDay × days (startDate up to startDate + months), rounded to cents.
 * Same formula as Frontend/src/lib/rental.ts → rentalPrice(), so the cart shows what gets stored.
 */
export function rentalPrice(pricePerDay, startDate, months) {
  const days = daysBetween(startDate, addMonths(startDate, months));
  return { days, price: Math.round(pricePerDay * days * 100) / 100 };
}

/** Planned return date of a stored rental; null for legacy rentals without months. */
export const rentalEnd = (row) => (row.months ? addMonths(row.start_date, row.months) : null);

/** Sum of item prices, in cents first so floats don't drift (0.1 + 0.2). */
export const sumPrices = (prices) => prices.reduce((cents, p) => cents + Math.round(p * 100), 0) / 100;

/**
 * Month counts allowed for one buggy from startDate: MIN_RENTAL_MONTHS up to the buggy's own
 * maxRentalMonths, as long as the period stays within maxRentalDays ("Max huurtermijn", as stored).
 */
export function allowedMonths(startDate, buggyMax, maxRentalDays) {
  const months = [];
  for (let n = MIN_RENTAL_MONTHS; n <= (buggyMax ?? 0); n++) {
    if (rentalLength(startDate, addMonths(startDate, n)) > maxRentalDays) break;
    months.push(n);
  }
  return months;
}
