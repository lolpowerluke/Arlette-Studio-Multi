import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './setup.js';

const admin = request.agent(app);
const tech = request.agent(app);

const PLOOI_PARTS = [
  'Frame', 'Handvaten', 'Plooimechanisme & vergrendeling', 'Voorwielen', 'Achterwielen', 'Rem', 'Zitdoek',
  'Gordel & gesp', 'Kap', 'Mand',
];

const types = async () => (await admin.get('/api/buggy-types')).body;
const byName = async (name) => (await types()).find((t) => t.name.toLowerCase() === name);

before(async () => {
  await admin.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
  await tech.post('/api/login').send({ role: 'technieker', email: 'jens@example.com', password: 'secret' });
});

test('seeded types have their default checklists', async () => {
  const draagmand = await byName('draagmand');
  assert.equal(draagmand.subtitle, 'Ligmand');
  assert.deepEqual(draagmand.parts, [
    'Kuip / bak', 'Matras', 'Binnenbekleding', 'Kap', 'Schort / afdekhoes', 'Draaggreep', 'Klikbevestiging',
  ]);
  const plooi = await byName('plooibuggy');
  assert.equal(plooi.subtitle, 'ééndelige buggy');
  assert.deepEqual(plooi.parts, PLOOI_PARTS);
  assert.ok((await byName('onderstel')).parts.includes('Adapters zitje/ ligmand'));
  assert.equal((await byName('zitje')).subtitle, 'Zitje');
});

test('new type gets plooibuggy parts and its own name; rename keeps the checklist', async () => {
  const res = await admin.post('/api/buggy-types').send({ name: 'tandem' });
  assert.equal(res.status, 201);
  assert.equal(res.body.subtitle, 'Tandem');
  assert.deepEqual(res.body.parts, PLOOI_PARTS);

  const saved = await admin.put(`/api/buggy-types/${res.body.id}/checklist`)
    .send({ subtitle: '  Duo  ', parts: [' Wielen ', 'Frame', 'Zitjes'] });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body, {
    id: res.body.id, name: 'tandem', prefix: res.body.prefix, buggyCount: 0,
    subtitle: 'Duo', parts: ['Wielen', 'Frame', 'Zitjes'],
  });
  assert.deepEqual((await byName('tandem')).parts, ['Wielen', 'Frame', 'Zitjes']);

  const renamed = await admin.put(`/api/buggy-types/${res.body.id}`).send({ name: 'Tweeling' });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.subtitle, 'Duo');
  assert.deepEqual(renamed.body.parts, ['Wielen', 'Frame', 'Zitjes']);
});

test('checklist validation', async () => {
  const { id } = await byName('zitje');
  const put = (body) => admin.put(`/api/buggy-types/${id}/checklist`).send(body);

  let res = await put({ subtitle: 'Zitje', parts: [] });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.ok(res.body.error.fields.parts);

  res = await put({ subtitle: 'Zitje', parts: ['Kap', ' kap '] });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.fields.parts);

  res = await put({ subtitle: '   ', parts: ['Kap'] });
  assert.equal(res.status, 400);
  assert.ok(res.body.error.fields.subtitle);

  res = await put({ subtitle: 'Zitje', parts: ['Kap', ''] });
  assert.equal(res.status, 400);
  assert.equal((await put({ subtitle: 'x'.repeat(61), parts: ['Kap'] })).status, 400);
  assert.equal((await put({ subtitle: 'Zitje', parts: ['x'.repeat(81)] })).status, 400);
  assert.equal((await put({ subtitle: 'Zitje', parts: Array.from({ length: 41 }, (_, i) => `P${i}`) })).status, 400);

  assert.equal((await byName('zitje')).subtitle, 'Zitje');
});

test('unknown type is 404, technieker 403, anonymous 401', async () => {
  const body = { subtitle: 'X', parts: ['Y'] };
  assert.equal((await admin.put('/api/buggy-types/999999/checklist').send(body)).status, 404);
  const { id } = await byName('plooibuggy');
  assert.equal((await tech.put(`/api/buggy-types/${id}/checklist`).send(body)).status, 403);
  assert.equal((await request(app).put(`/api/buggy-types/${id}/checklist`).send(body)).status, 401);
  assert.equal((await tech.get('/api/buggy-types')).status, 200);
});
