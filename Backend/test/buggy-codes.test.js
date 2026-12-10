import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './setup.js';

const admin = request.agent(app);

const buggy = (type, brand) => ({
  name: 'Test', type, brand, status: 'beschikbaar', zone: '1A', maxWeightKg: 22,
  maxRentalMonths: 12, features: [], compatibleWith: [], pricePerDay: 0, isNew: false,
});

before(async () => {
  await admin.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
});

test('code is type prefix + brand short + per-brand counter', async () => {
  const brand = (await admin.post('/api/brands').send({ name: 'Codemerk', short: 'cmk' })).body;
  assert.equal(brand.short, 'CMK');

  const codes = [];
  for (const type of ['plooibuggy', 'Zitje', 'plooibuggy']) {
    const res = await admin.post('/api/buggies').send(buggy(type, 'codemerk'));
    assert.equal(res.status, 201);
    codes.push(res.body.code);
  }
  assert.deepEqual(codes, ['PLCMK001', 'ZICMK002', 'PLCMK003']);
});

test('brand short is derived when missing and must be unique', async () => {
  assert.equal((await admin.post('/api/brands').send({ name: 'Abcdef' })).body.short, 'AB1');
  assert.equal((await admin.post('/api/brands').send({ name: 'Q', short: 'CMK' })).status, 400);
  assert.equal((await admin.post('/api/brands').send({ name: 'Q', short: 'TOOLONG' })).status, 400);
});

test('types are managed like brands', async () => {
  const type = (await admin.post('/api/buggy-types').send({ name: 'Wandelwagen' })).body;
  assert.equal(type.prefix, 'WA');
  assert.equal((await admin.post('/api/buggy-types').send({ name: 'wagen' })).status, 400);

  const created = (await admin.post('/api/buggies').send(buggy('wandelwagen', 'Thule'))).body;
  assert.equal(created.type, 'Wandelwagen');
  assert.equal((await admin.delete(`/api/buggy-types/${type.id}`)).status, 409);

  await admin.put(`/api/buggy-types/${type.id}`).send({ name: 'Kinderwagen' });
  assert.equal((await admin.get(`/api/buggies/${created.id}`)).body.type, 'Kinderwagen');
  assert.equal((await admin.post('/api/buggies').send(buggy('fiets', 'Thule'))).status, 400);
});
