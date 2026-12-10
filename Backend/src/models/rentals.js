import db from '../config/db.js';
import { addMonths } from '../utils/dates.js';

// Rentals are kept this long after the buggy is returned, then deleted
export const RENTAL_RETENTION_MONTHS = 24;
const DAY_MS = 86_400_000;

/**
 * Deletes rentals whose buggy came back more than RENTAL_RETENTION_MONTHS ago, plus orders left empty.
 * There is no return date yet: end_date (planned return) is used, start_date for legacy rentals without one.
 */
export function purgeOldRentals(today = new Date().toISOString().slice(0, 10)) {
  const cutoff = addMonths(today, -RENTAL_RETENTION_MONTHS);
  return db.transaction(async () => {
    const { changes } = await db.run('DELETE FROM rentals WHERE COALESCE(end_date, start_date) < ?', cutoff);
    await db.run('DELETE FROM orders WHERE id NOT IN (SELECT order_id FROM rentals WHERE order_id IS NOT NULL)');
    return changes;
  });
}

// Runs the purge now and then once a day
export function scheduleRentalPurge() {
  const run = () => purgeOldRentals()
    .then((n) => n && console.log(`purged ${n} old rental(s)`))
    .catch((err) => console.error('rental purge failed:', err));
  run();
  setInterval(run, DAY_MS).unref();
}
