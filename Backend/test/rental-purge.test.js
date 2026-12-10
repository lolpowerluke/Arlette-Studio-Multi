import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from './setup.js';
import { purgeOldRentals } from '../src/models/rentals.js';

test('purgeOldRentals deletes rentals returned more than 24 months ago, and empty orders', async () => {
  const { id: buggyId } = await db.run(`INSERT INTO buggies (code, name, brand, zone, max_weight_kg, max_rental_months, status) VALUES ('PURGE1', 'Purge', 'X', 'A', 15, 12, 'beschikbaar')`);
  const order = async () => (await db.run(`INSERT INTO orders (contact_name, email, phone) VALUES ('a', 'a@x.be', '1')`)).id;
  const oldOrder = await order();
  const keptOrder = await order();
  const rental = (orderId, start, end) => db.run(`
    INSERT INTO rentals (order_id, buggy_id, contact_name, email, phone, start_date, end_date)
    VALUES (?, ?, 'a', 'a@x.be', '1', ?, ?)`, orderId, buggyId, start, end);
  await rental(oldOrder, '2024-01-01', '2024-12-09');   // returned 24 months + 1 day ago
  await rental(keptOrder, '2024-01-01', '2024-12-10');  // exactly 24 months: kept
  await rental(null, '2024-12-01', null);               // legacy, no end date

  assert.equal(await purgeOldRentals('2026-12-10'), 2);
  const left = await db.all('SELECT end_date FROM rentals WHERE buggy_id = ?', buggyId);
  assert.deepEqual(left.map((r) => r.end_date), ['2024-12-10']);
  assert.equal(await db.get('SELECT id FROM orders WHERE id = ?', oldOrder), undefined);
  assert.ok(await db.get('SELECT id FROM orders WHERE id = ?', keptOrder));
});
