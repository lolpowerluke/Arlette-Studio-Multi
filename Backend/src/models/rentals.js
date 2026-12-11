import db from '../config/db.js';
import { addMonths } from '../utils/dates.js';
import { rentalEnd } from '../constants/rental.js';

// Rentals are kept this long after the buggy is returned, then deleted
export const RENTAL_RETENTION_MONTHS = 24;

/**
 * Deletes finished rentals (afgerond, geannuleerd) whose buggy came back more than RENTAL_RETENTION_MONTHS ago,
 * plus orders left empty. Uses the real return date; the planned one for older or cancelled rentals.
 * Rentals still running are never deleted, however late they are.
 */
export function purgeOldRentals(today = new Date().toISOString().slice(0, 10)) {
  const cutoff = addMonths(today, -RENTAL_RETENTION_MONTHS);
  return db.transaction(async () => {
    const finished = await db.all("SELECT * FROM rentals WHERE status IN ('afgerond', 'geannuleerd')");
    const old = finished.filter((r) => (r.returned_at ?? rentalEnd(r) ?? r.start_date) < cutoff).map((r) => r.id);
    if (old.length) await db.run(`DELETE FROM rentals WHERE id IN (${old.map(() => '?').join(', ')})`, ...old);
    await db.run('DELETE FROM orders WHERE NOT EXISTS (SELECT 1 FROM rentals WHERE rentals.order_id = orders.id)');
    return old.length;
  });
}

const SELECT_WITH_BUGGY = `
  SELECT rentals.*, orders.contact_name, orders.email, orders.phone, buggies.code AS buggy_code, buggies.name AS buggy_name, buggies.intake_id AS buggy_intake_id,
    buggies.zone AS buggy_zone, buggies.status AS buggy_status,
    babytheken.name AS babytheek_name, users.municipality AS municipality
  FROM rentals JOIN orders ON orders.id = rentals.order_id JOIN buggies ON buggies.id = rentals.buggy_id
  LEFT JOIN babytheken ON babytheken.id = orders.babytheek_id
  LEFT JOIN users ON users.id = orders.volunteer_id
`;

/** Rentals in the given statuses, soonest start first. */
export function listRentals(statuses) {
  return db.all(
    `${SELECT_WITH_BUGGY} WHERE rentals.status IN (${statuses.map(() => '?').join(', ')})
     ORDER BY rentals.start_date, rentals.id`,
    ...statuses,
  );
}

export function findRental(id) {
  return db.get(`${SELECT_WITH_BUGGY} WHERE rentals.id = ?`, id);
}

export function setRentalStatus(id, status, returnedAt) {
  return returnedAt
    ? db.run('UPDATE rentals SET status = ?, returned_at = ? WHERE id = ?', status, returnedAt, id)
    : db.run('UPDATE rentals SET status = ? WHERE id = ?', status, id);
}

/** The buggy is released or scrapped: its returned rental is done. */
export async function finishReturnedRental(buggyId) {
  const rows = await db.all("SELECT id FROM rentals WHERE buggy_id = ? AND status = 'terug'", buggyId);
  await db.run("UPDATE rentals SET status = 'afgerond' WHERE buggy_id = ? AND status = 'terug'", buggyId);
  return rows.map((r) => r.id);
}
