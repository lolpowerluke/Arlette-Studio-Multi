import db from '../config/db.js';
import { addMonths } from '../utils/dates.js';

// Rentals are kept this long after the buggy is returned, then deleted
export const RENTAL_RETENTION_MONTHS = 24;

/**
 * Deletes finished rentals (afgerond, geannuleerd) whose buggy came back more than RENTAL_RETENTION_MONTHS ago,
 * plus orders left empty. Uses the real return date; end_date (planned return) for older or cancelled rentals.
 * Rentals still running are never deleted, however late they are.
 */
export function purgeOldRentals(today = new Date().toISOString().slice(0, 10)) {
  const cutoff = addMonths(today, -RENTAL_RETENTION_MONTHS);
  return db.transaction(async () => {
    const { changes } = await db.run(`
      DELETE FROM rentals WHERE status IN ('afgerond', 'geannuleerd')
        AND COALESCE(returned_at, end_date, start_date) < ?
    `, cutoff);
    await db.run('DELETE FROM orders WHERE id NOT IN (SELECT order_id FROM rentals WHERE order_id IS NOT NULL)');
    return changes;
  });
}

const SELECT_WITH_BUGGY = `
  SELECT rentals.*, buggies.code AS buggy_code, buggies.name AS buggy_name, buggies.intake_id AS buggy_intake_id,
    buggies.zone AS buggy_zone, buggies.status AS buggy_status
  FROM rentals JOIN buggies ON buggies.id = rentals.buggy_id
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
