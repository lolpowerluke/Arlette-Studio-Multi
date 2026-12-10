import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, db } from './setup.js';
import { addMonths, earliestStartDate } from '../src/utils/dates.js';
import { setSetting } from '../src/models/settings.js';
import { allowedMonths, rentalLength } from '../src/constants/rental.js';

const admin = request.agent(app);
const volunteer = request.agent(app);
const buggyIds = [];

const contact = { contactName: 'Sara Peeters', email: 'sara@example.com', phone: '0470 12 34 56' };
const count = async (table) => (await db.get(`SELECT COUNT(*) AS n FROM ${table}`)).n;

before(async () => {
  await admin.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
  await volunteer.post('/api/login').send({ role: 'vrijwilliger', code: '075647' });
  await setSetting('bufferDays', 15);
  await setSetting('maxRentalDays', 365);
  for (const maxRentalMonths of [24, 3]) {
    const res = await admin.post('/api/buggies').send({
      name: 'Order test', type: 'plooibuggy', brand: 'Thule', status: 'beschikbaar', zone: '1A',
      maxWeightKg: 22, maxRentalMonths, features: [], compatibleWith: [], pricePerDay: 1, isNew: false,
    });
    buggyIds.push(res.body.id);
  }
});

test('allowedMonths follows the buggy and maxRentalDays', () => {
  assert.deepEqual(allowedMonths('2026-01-01', 24, 365), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(allowedMonths('2026-01-01', 24, 356), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(allowedMonths('2026-01-01', 3, 365), [1, 2, 3]);
  assert.deepEqual(allowedMonths('2026-01-01', 12, 20), [], 'shorter than a month');
  assert.equal(allowedMonths('2027-03-01', 12, 365).length, 12, 'a year over 29 Feb 2028 still fits 365');
  assert.equal(rentalLength('2027-03-01', '2028-03-01'), 365);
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
  const rows = await db.all('SELECT * FROM rentals WHERE order_id = ?', res.body.id);
  assert.equal(rows.length, 2);
});

const orderOne = (months, startDate = earliestStartDate(15), buggyId = buggyIds[0]) =>
  volunteer.post('/api/orders').send({ ...contact, items: [{ buggyId, startDate, months }] });

test('the period is at least 1 month and within maxRentalDays', async () => {
  assert.ok((await orderOne(13)).body.error.fields['items.0.months'], '365 days caps a 24-month buggy at 12');
  assert.ok((await orderOne(0)).body.error.fields['items.0.months']);
  assert.equal((await orderOne(12)).status, 201);

  await setSetting('maxRentalDays', 100);
  try {
    assert.ok((await orderOne(4)).body.error.fields['items.0.months'], '4 months > 100 days');
    assert.equal((await orderOne(3)).status, 201);
  } finally {
    await setSetting('maxRentalDays', 365);
  }
});

test('the start date must be within maxBufferDays', async () => {
  assert.ok((await orderOne(1, earliestStartDate(113))).body.error.fields['items.0.startDate'], 'default 112 days');
  await setSetting('maxBufferDays', 60);
  try {
    assert.ok((await orderOne(1, earliestStartDate(61))).body.error.fields['items.0.startDate']);
    assert.equal((await orderOne(1, earliestStartDate(60))).status, 201);
  } finally {
    await setSetting('maxBufferDays', 112);
  }
});

test('settings defaults are stored: 16 weeks max buffer, 365 days max period', async () => {
  const stored = async (key) => JSON.parse((await db.get('SELECT value FROM settings WHERE `key` = ?', key)).value);
  assert.equal((await stored('maxBufferDays')), 112);
  assert.equal((await stored('maxRentalDays')), 365);
  const res = await volunteer.get('/api/settings');
  assert.equal(res.body.maxBufferDays, 112);
});

test('an invalid item rejects the whole order', async () => {
  const orders = (await count('orders'));
  const rentals = (await count('rentals'));
  const res = await volunteer.post('/api/orders').send({
    ...contact,
    items: [
      { buggyId: buggyIds[0], startDate: earliestStartDate(0), months: 1 },
      { buggyId: buggyIds[1], startDate: earliestStartDate(15), months: 4 },
    ],
  });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.fields['items.0.startDate']);
  assert.ok(res.body.error.fields['items.1.months'], 'buggy max is 3 months');
  assert.equal((await count('orders')), orders);
  assert.equal((await count('rentals')), rentals);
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
