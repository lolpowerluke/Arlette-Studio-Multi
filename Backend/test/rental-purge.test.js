import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from './setup.js';
import { purgeOldRentals } from '../src/models/rentals.js';

test('purgeOldRentals deletes finished rentals returned more than 24 months ago, and empty orders', async () => {
  const { id: buggyId } = await db.run(`INSERT INTO buggies (code, name, brand, zone, max_weight_kg, max_rental_months, status) VALUES ('PURGE1', 'Purge', 'X', 'A', 15, 12, 'beschikbaar')`);
  const order = async () => (await db.run(`INSERT INTO orders (contact_name, email, phone) VALUES ('a', 'a@x.be', '1')`)).id;
  const oldOrder = await order();
  const keptOrder = await order();
  const rental = (orderId, start, end, status = 'afgerond', returnedAt = null) => db.run(`
    INSERT INTO rentals (order_id, buggy_id, contact_name, email, phone, start_date, end_date, status, returned_at)
    VALUES (?, ?, 'a', 'a@x.be', '1', ?, ?, ?, ?)`, orderId, buggyId, start, end, status, returnedAt);
  await rental(oldOrder, '2024-01-01', '2024-12-09');   // planned return 24 months + 1 day ago
  await rental(keptOrder, '2024-01-01', '2024-12-10');  // exactly 24 months: kept
  await rental(null, '2024-12-01', null);               // legacy, no end date
  await rental(null, '2024-01-01', '2024-06-01', 'afgerond', '2025-01-01'); // came back late: real return date counts
  await rental(null, '2024-01-01', '2024-06-01', 'opgehaald');              // never returned: kept

  assert.equal(await purgeOldRentals('2026-12-10'), 2);
  const left = await db.all('SELECT end_date, status FROM rentals WHERE buggy_id = ? ORDER BY id', buggyId);
  assert.deepEqual(left.map((r) => [r.end_date, r.status]), [['2024-12-10', 'afgerond'], ['2024-06-01', 'afgerond'], ['2024-06-01', 'opgehaald']]);
  assert.equal(await db.get('SELECT id FROM orders WHERE id = ?', oldOrder), undefined);
  assert.ok(await db.get('SELECT id FROM orders WHERE id = ?', keptOrder));
});
