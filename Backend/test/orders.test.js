import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, db } from './setup.js';
import { addMonths, earliestStartDate } from '../src/utils/dates.js';
import { setSetting } from '../src/models/settings.js';

const admin = request.agent(app);
const volunteer = request.agent(app);
const buggyIds = [];

const contact = { contactName: 'Sara Peeters', email: 'sara@example.com', phone: '0470 12 34 56' };
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

before(async () => {
  await admin.post('/api/login').send({ role: 'admin', name: 'Gwen', password: 'secret' });
  await volunteer.post('/api/login').send({ role: 'vrijwilliger', code: '075647' });
  setSetting('bufferDays', 15);
  for (const maxRentalMonths of [24, 3]) {
    const res = await admin.post('/api/buggies').send({
      name: 'Order test', type: 'plooibuggy', brand: 'Thule', status: 'beschikbaar', zone: '1A',
      maxWeightKg: 22, maxRentalMonths, features: [], compatibleWith: [], pricePerDay: 1, isNew: false,
    });
    buggyIds.push(res.body.id);
  }
});

test('addMonths clamps to the end of the month', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-11-15', 3), '2027-02-15');
});

test('an order creates one rental per item', async () => {
  const startDate = earliestStartDate(15);
  const res = await volunteer.post('/api/orders').send({
    ...contact,
    items: [{ buggyId: buggyIds[0], startDate, months: 12 }, { buggyId: buggyIds[1], startDate, months: 2 }],
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.items[1].endDate, addMonths(startDate, 2));
  const rows = db.prepare('SELECT * FROM rentals WHERE order_id = ?').all(res.body.id);
  assert.equal(rows.length, 2);
});

test('the period is 1 month to 1 year, capped by the buggy', async () => {
  const startDate = earliestStartDate(15);
  const order = (months, buggyId = buggyIds[0]) =>
    volunteer.post('/api/orders').send({ ...contact, items: [{ buggyId, startDate, months }] });
  assert.ok((await order(13)).body.error.fields['items.0.months'], '24-month buggy still capped at 12');
  assert.ok((await order(0)).body.error.fields['items.0.months']);
  assert.equal((await order(12)).status, 201);
});

test('an invalid item rejects the whole order', async () => {
  const orders = count('orders');
  const rentals = count('rentals');
  const res = await volunteer.post('/api/orders').send({
    ...contact,
    items: [
      { buggyId: buggyIds[0], startDate: earliestStartDate(15), months: 1 },
      { buggyId: buggyIds[1], startDate: earliestStartDate(0), months: 4 },
    ],
  });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.fields['items.1.startDate']);
  assert.ok(res.body.error.fields['items.1.months']);
  assert.equal(count('orders'), orders);
  assert.equal(count('rentals'), rentals);
});

test('empty orders, duplicates and bad contact data are refused', async () => {
  const startDate = earliestStartDate(15);
  const empty = await volunteer.post('/api/orders').send({ ...contact, items: [] });
  assert.equal(empty.status, 400);

  const dup = await volunteer.post('/api/orders').send({
    ...contact,
    items: [{ buggyId: buggyIds[0], startDate, months: 1 }, { buggyId: buggyIds[0], startDate, months: 1 }],
  });
  assert.ok(dup.body.error.fields['items.1.buggyId']);

  const bad = await volunteer.post('/api/orders').send({ ...contact, email: 'nope', items: [] });
  assert.ok(bad.body.error.fields.email);
});

test('orders need a login', async () => {
  assert.equal((await request(app).post('/api/orders').send({ ...contact, items: [] })).status, 401);
});
