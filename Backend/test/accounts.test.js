import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { app, db } from './setup.js';

// Logged in once and shared: /api/login allows 10 attempts per IP
const admin = request.agent(app);
const volunteer = request.agent(app);

const countUsers = () => db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
const create = (body, agent = admin) => agent.post('/api/volunteers').send(body);

before(async () => {
  const a = await admin.post('/api/login').send({ role: 'admin', name: 'Gwen', password: 'secret' });
  const v = await volunteer.post('/api/login').send({ role: 'vrijwilliger', code: '075647' });
  assert.equal(a.status, 200);
  assert.equal(v.status, 200);
});

describe('admin creates a vrijwilliger account', () => {
  test('without a code: one is generated and can be used to log in', async () => {
    const res = await create({ firstName: '  Sofie ', lastName: 'Peeters' });
    assert.equal(res.status, 201);
    assert.deepEqual(Object.keys(res.body).sort(), ['code', 'firstName', 'id', 'lastName']);
    assert.equal(res.body.firstName, 'Sofie');
    assert.equal(res.body.lastName, 'Peeters');
    assert.match(res.body.code, /^\d{6}$/);

    const list = await admin.get('/api/volunteers');
    assert.deepEqual(list.body.find((v) => v.id === res.body.id), res.body);

    const login = await request(app).post('/api/login').send({ role: 'vrijwilliger', code: res.body.code });
    assert.equal(login.status, 200);
    assert.deepEqual(login.body, {
      id: res.body.id,
      role: 'vrijwilliger',
      firstName: 'Sofie',
      lastName: 'Peeters',
    });
  });

  test('with a code: it stays a string with leading zeros', async () => {
    const res = await create({ firstName: 'Nora', lastName: 'Claes', code: '000042' });
    assert.equal(res.status, 201);
    assert.equal(res.body.code, '000042');
  });

  const invalid = [
    ['empty body', {}, ['firstName', 'lastName']],
    ['blank first name', { firstName: '  ', lastName: 'Allen' }, ['firstName']],
    ['missing last name', { firstName: 'Jan' }, ['lastName']],
    ['short code', { firstName: 'Jan', lastName: 'Allen', code: '123' }, ['code']],
    ['non-digit code', { firstName: 'Jan', lastName: 'Allen', code: '12a456' }, ['code']],
    ['numeric code', { firstName: 'Jan', lastName: 'Allen', code: 123456 }, ['code']],
  ];
  for (const [label, body, fields] of invalid) {
    test(`rejects ${label}`, async () => {
      const total = countUsers();
      const res = await create(body);
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'VALIDATION_ERROR');
      assert.deepEqual(Object.keys(res.body.error.fields).sort(), fields);
      assert.equal(countUsers(), total);
    });
  }

  test('rejects a code that is already in use', async () => {
    const total = countUsers();
    const res = await create({ firstName: 'Piet', lastName: 'Maes', code: '075647' });
    assert.equal(res.status, 409);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.equal(countUsers(), total);
  });

  test('only admins may create accounts', async () => {
    const total = countUsers();
    const body = { firstName: 'Piet', lastName: 'Maes' };
    assert.equal((await create(body, request(app))).status, 401);
    assert.equal((await create(body, volunteer)).status, 403);
    assert.equal(countUsers(), total);
  });

  test('extra admin fields never produce an admin', async () => {
    const res = await create({ role: 'admin', name: 'Sneaky', password: 'geheim', firstName: 'An', lastName: 'Maes' });
    assert.equal(res.status, 201);
    const row = db.prepare('SELECT role, name, password_hash FROM users WHERE id = ?').get(res.body.id);
    assert.deepEqual({ ...row }, { role: 'vrijwilliger', name: null, password_hash: null });
  });
});

describe('admin creates an admin account', () => {
  const insertAdmin = (name, hash) =>
    db.prepare(`
      INSERT INTO users (role, first_name, last_name, name, password_hash) VALUES ('admin', 'Kiara', 'Test', ?, ?)
    `).run(name, hash);

  // The schema is ready for more than one admin, the API is not (see todos)
  test('a second admin in the database can log in', async () => {
    insertAdmin('Kiara', await bcrypt.hash('geheim', 4));
    const res = await request(app).post('/api/login').send({ role: 'admin', name: 'Kiara', password: 'geheim' });
    assert.equal(res.status, 200);
    assert.equal(res.body.role, 'admin');
    assert.equal(res.body.firstName, 'Kiara');
  });

  test('the database rejects a duplicate login name', () => {
    assert.throws(() => insertAdmin('Gwen', 'hash'), { code: 'SQLITE_CONSTRAINT_UNIQUE' });
  });

  // No endpoint, contract or screen exists yet
  test.todo('with firstName, lastName, name and password; the new admin can log in');
  test.todo('rejects missing fields with VALIDATION_ERROR');
  test.todo('rejects a login name that is already in use with CONFLICT');
  test.todo('is forbidden for vrijwilligers and anonymous visitors');
  test.todo('stores a bcrypt hash and never returns the password or hash');
});
