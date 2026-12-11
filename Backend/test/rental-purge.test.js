import { test } from 'node:test';
import assert from 'node:assert/strict';
import { db } from './setup.js';
import { purgeOldRentals } from '../src/models/rentals.js';
import { purgeExpiredSessions } from '../src/models/sessions.js';

test('purgeOldRentals deletes finished rentals returned more than 24 months ago, and empty orders', async () => {
  const { id: buggyId } = await db.run(`
    INSERT INTO buggies (code, name, type_id, brand_id, zone, max_weight_kg, max_rental_months, status)
    VALUES ('PURGE1', 'Purge', (SELECT MIN(id) FROM buggy_types), (SELECT MIN(id) FROM brands), 'A', 15, 12, 'beschikbaar')`);
  const order = async () => (await db.run(`INSERT INTO orders (contact_name, email, phone) VALUES ('a', 'a@x.be', '1')`)).id;
  const oldOrder = await order();
  const keptOrder = await order();
  const rental = async (orderId, start, months, status = 'afgerond', returnedAt = null) => db.run(`
    INSERT INTO rentals (order_id, buggy_id, start_date, months, status, returned_at)
    VALUES (?, ?, ?, ?, ?, ?)`, orderId ?? await order(), buggyId, start, months, status, returnedAt);
  await rental(oldOrder, '2023-12-09', 12);   // planned return 24 months + 1 day ago
  await rental(keptOrder, '2023-12-10', 12);  // exactly 24 months: kept
  await rental(null, '2024-12-01', null);     // legacy, no months: start date counts
  await rental(null, '2024-01-01', 5, 'afgerond', '2025-01-01'); // came back late: real return date counts
  await rental(null, '2024-01-01', 5, 'opgehaald');              // never returned: kept

  assert.equal(await purgeOldRentals('2026-12-10'), 2);
  const left = await db.all('SELECT start_date, status FROM rentals WHERE buggy_id = ? ORDER BY id', buggyId);
  assert.deepEqual(left.map((r) => [r.start_date, r.status]), [['2023-12-10', 'afgerond'], ['2024-01-01', 'afgerond'], ['2024-01-01', 'opgehaald']]);
  assert.equal(await db.get('SELECT id FROM orders WHERE id = ?', oldOrder), undefined);
  assert.ok(await db.get('SELECT id FROM orders WHERE id = ?', keptOrder));
});

test('purgeExpiredSessions deletes only expired sessions', async () => {
  const { id: userId } = await db.get('SELECT id FROM users LIMIT 1');
  await db.run("INSERT INTO sessions (id, user_id, expires_at) VALUES ('old', ?, '2000-01-01T00:00:00.000Z')", userId);
  await db.run("INSERT INTO sessions (id, user_id, expires_at) VALUES ('new', ?, '2999-01-01T00:00:00.000Z')", userId);
  assert.ok(await purgeExpiredSessions() >= 1);
  assert.equal(await db.get("SELECT id FROM sessions WHERE id = 'old'"), undefined);
  assert.ok(await db.get("SELECT id FROM sessions WHERE id = 'new'"));
});
