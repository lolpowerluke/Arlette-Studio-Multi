import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, db } from './setup.js';
import { earliestStartDate } from '../src/utils/dates.js';
import { purgeScrappedBuggies } from '../src/models/buggies.js';

const admin = request.agent(app);
const tech = request.agent(app);
const volunteer = request.agent(app);

const contact = { contactName: 'Sara Peeters', email: 'sara@example.com', phone: '0470 12 34 56' };

const newBuggy = async (name = 'Werkplaats') => (await admin.post('/api/buggies').send({
  name, type: 'plooibuggy', brand: 'Thule', status: 'beschikbaar', zone: '4A', maxWeightKg: 22,
  maxRentalMonths: 12, features: [], compatibleWith: [], pricePerDay: 2, isNew: false,
})).body;

// Orders a fresh buggy; returns the buggy and its rental id
async function rentOne() {
  const buggy = await newBuggy();
  const order = await volunteer.post('/api/orders').send({
    ...contact, items: [{ buggyId: buggy.id, startDate: earliestStartDate(15), months: 1 }],
  });
  assert.equal(order.status, 201);
  return { buggy, rentalId: order.body.items[0].rentalId };
}

const buggyOf = async (id) => (await admin.get(`/api/buggies/${id}`)).body;
const rentalStatus = async (id) => (await db.get('SELECT status FROM rentals WHERE id = ?', id)).status;
const advance = (agent, id, status) => agent.patch(`/api/rentals/${id}/status`).send({ status });

// Walks a rental to "terug": the buggy then waits for inspection
async function returned() {
  const rent = await rentOne();
  for (const status of ['klaar', 'opgehaald', 'terug']) assert.equal((await advance(tech, rent.rentalId, status)).status, 200);
  return rent;
}

before(async () => {
  await admin.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
  await tech.post('/api/login').send({ role: 'admin', email: 'jens@example.com', password: 'secret' });
  await volunteer.post('/api/login').send({ role: 'vrijwilliger', code: '075647' });
});

describe('rentals in the werkplaats', () => {
  test('move one step at a time and set the buggy status', async () => {
    const { buggy, rentalId } = await rentOne();
    assert.equal((await buggyOf(buggy.id)).status, 'gereserveerd');

    assert.equal((await advance(tech, rentalId, 'opgehaald')).status, 409, 'cannot skip klaar');
    assert.equal((await advance(tech, rentalId, 'klaar')).body.status, 'klaar');
    assert.equal((await advance(tech, rentalId, 'opgehaald')).body.status, 'opgehaald');
    assert.equal((await buggyOf(buggy.id)).status, 'uitgeleend');
    assert.equal((await advance(tech, rentalId, 'klaar')).status, 409, 'never backwards');

    const back = await advance(tech, rentalId, 'terug');
    assert.equal(back.body.status, 'terug');
    assert.equal(back.body.returnedAt, new Date().toISOString().slice(0, 10));
    const inspected = await buggyOf(buggy.id);
    assert.equal(inspected.status, 'te_inspecteren');
    assert.deepEqual([inspected.needsRepair, inspected.needsCleaning], [true, true], 'nothing done yet');
    assert.equal((await advance(tech, rentalId, 'afgerond')).status, 409, 'the inspection closes it');
  });

  test('a technieker sees name and phone, never email or prices', async () => {
    const { rentalId } = await rentOne();
    const own = (await tech.get('/api/rentals?status=gereserveerd')).body.find((r) => r.id === rentalId);
    assert.equal(own.contactName, contact.contactName);
    assert.equal(own.phone, contact.phone);
    for (const key of ['email', 'price', 'pricePerDay']) assert.equal(key in own, false, key);
    assert.equal(own.buggy.zone, '4A');

    const full = (await admin.get('/api/rentals?status=gereserveerd')).body.find((r) => r.id === rentalId);
    assert.equal(full.email, contact.email);
    assert.equal(full.pricePerDay, 2);
  });

  test('only an admin cancels, and only before pickup', async () => {
    const { buggy, rentalId } = await rentOne();
    assert.equal((await advance(tech, rentalId, 'geannuleerd')).status, 403);
    assert.equal((await advance(admin, rentalId, 'geannuleerd')).body.status, 'geannuleerd');
    assert.equal((await buggyOf(buggy.id)).status, 'beschikbaar');

    const picked = await rentOne();
    await advance(tech, picked.rentalId, 'klaar');
    await advance(tech, picked.rentalId, 'opgehaald');
    assert.equal((await advance(admin, picked.rentalId, 'geannuleerd')).status, 409);
  });

  test('volunteers have no access', async () => {
    assert.equal((await volunteer.get('/api/rentals')).status, 403);
    assert.equal((await volunteer.patch('/api/rentals/1/status').send({ status: 'klaar' })).status, 403);
  });
});

describe('inspection and maintenance', () => {
  test('nothing to do: the buggy is free again and the rental is done', async () => {
    const { buggy, rentalId } = await returned();
    const res = await tech.post(`/api/buggies/${buggy.id}/inspection`).send({ needsRepair: false, needsCleaning: false });
    assert.equal(res.body.status, 'beschikbaar');
    assert.equal(await rentalStatus(rentalId), 'afgerond');
  });

  test('repair and cleaning are ticked off one by one', async () => {
    const { buggy, rentalId } = await returned();
    const inspected = await tech.post(`/api/buggies/${buggy.id}/inspection`).send({ needsRepair: true, needsCleaning: true });
    assert.equal(inspected.body.status, 'te_herstellen');
    assert.equal((await tech.post(`/api/buggies/${buggy.id}/inspection`).send({ needsRepair: false, needsCleaning: false })).status, 409);

    await tech.patch(`/api/buggies/${buggy.id}/status`).send({ status: 'in_reparatie' });
    const repaired = await tech.patch(`/api/buggies/${buggy.id}/maintenance`).send({ repaired: true });
    assert.deepEqual([repaired.body.status, repaired.body.needsRepair, repaired.body.needsCleaning], ['in_reparatie', false, true]);
    assert.deepEqual([repaired.body.repairDone, repaired.body.cleaningDone], [true, false]);

    assert.equal(await rentalStatus(rentalId), 'terug');

    const cleaned = await tech.patch(`/api/buggies/${buggy.id}/maintenance`).send({ cleaned: true });
    assert.equal(cleaned.body.status, 'beschikbaar');
    assert.equal(await rentalStatus(rentalId), 'afgerond');
  });

  test('a task that was never needed is not done', async () => {
    const { buggy } = await returned();
    await tech.post(`/api/buggies/${buggy.id}/inspection`).send({ needsRepair: false, needsCleaning: true });
    const fresh = await admin.get(`/api/buggies/${buggy.id}`);
    assert.deepEqual([fresh.body.needsRepair, fresh.body.repairDone], [false, false]);
  });

  test('flow statuses cannot be set by hand', async () => {
    const { buggy } = await rentOne();
    assert.equal((await tech.patch(`/api/buggies/${buggy.id}/status`).send({ status: 'te_herstellen' })).status, 409);
    assert.equal((await admin.post('/api/buggies').send({ ...buggy, status: 'afgeschreven' })).status, 400);
  });
});

describe('scrapping', () => {
  test('a technieker proposes, only an admin scraps or rejects', async () => {
    const { buggy, rentalId } = await returned();
    const proposed = await tech.post(`/api/buggies/${buggy.id}/inspection`)
      .send({ needsRepair: true, needsCleaning: false, proposeScrap: true, scrapReason: 'Frame gebroken' });
    assert.equal(proposed.body.status, 'af_te_schrijven');
    assert.equal(proposed.body.scrapReason, 'Frame gebroken');

    assert.equal((await tech.post(`/api/buggies/${buggy.id}/scrap`)).status, 403);
    assert.equal((await tech.delete(`/api/buggies/${buggy.id}/scrap-proposal`)).status, 403);

    const rejected = await admin.delete(`/api/buggies/${buggy.id}/scrap-proposal`);
    assert.deepEqual([rejected.body.status, rejected.body.scrapReason], ['te_herstellen', null]);
    assert.equal((await tech.post(`/api/buggies/${buggy.id}/scrap-proposal`)).status, 400, 'reason required');
    const reproposed = await tech.post(`/api/buggies/${buggy.id}/scrap-proposal`).send({ scrapReason: '  Wiel kapot  ' });
    assert.deepEqual([reproposed.body.status, reproposed.body.scrapReason], ['af_te_schrijven', 'Wiel kapot']);

    const scrapped = await admin.post(`/api/buggies/${buggy.id}/scrap`);
    assert.equal(scrapped.body.status, 'afgeschreven');
    assert.ok(scrapped.body.scrappedAt);
    assert.equal(await rentalStatus(rentalId), 'afgerond');

    assert.equal((await tech.get(`/api/buggies/${buggy.id}`)).status, 404, 'gone for the technieker');
    assert.ok(!(await admin.get('/api/buggies?all=true')).body.some((b) => b.id === buggy.id), 'not in the default list');
    assert.ok((await admin.get('/api/buggies?all=true&status=afgeschreven')).body.some((b) => b.id === buggy.id));

    const undone = await admin.delete(`/api/buggies/${buggy.id}/scrap`);
    assert.deepEqual([undone.body.status, undone.body.scrappedAt], ['te_herstellen', null]);
  });

  test('proposing from the inspection needs a reason', async () => {
    const { buggy } = await returned();
    const res = await tech.post(`/api/buggies/${buggy.id}/inspection`)
      .send({ needsRepair: true, needsCleaning: false, proposeScrap: true, scrapReason: ' ' });
    assert.equal(res.status, 400);
    assert.deepEqual(Object.keys(res.body.error.fields), ['scrapReason']);
  });

  test('a reserved buggy cannot be scrapped', async () => {
    const { buggy } = await rentOne();
    assert.equal((await admin.post(`/api/buggies/${buggy.id}/scrap`)).status, 409);
  });

  test('scrapped buggies are deleted after 14 days, with their rentals', async () => {
    const { buggy: old, rentalId } = await returned();
    const recent = await newBuggy();
    for (const b of [old, recent]) await admin.post(`/api/buggies/${b.id}/scrap`);
    const now = new Date();
    const daysAgo = (n) => new Date(now.getTime() - n * 86_400_000).toISOString();
    await db.run('UPDATE buggies SET scrapped_at = ? WHERE id = ?', daysAgo(14.01), old.id);
    await db.run('UPDATE buggies SET scrapped_at = ? WHERE id = ?', daysAgo(13.9), recent.id);

    assert.equal(await purgeScrappedBuggies(now), 1);
    assert.equal(await db.get('SELECT id FROM buggies WHERE id = ?', old.id), undefined);
    assert.equal(await db.get('SELECT id FROM rentals WHERE id = ?', rentalId), undefined);
    assert.ok(await db.get('SELECT id FROM buggies WHERE id = ?', recent.id));
  });
});
