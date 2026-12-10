import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './setup.js';

// PUT/DELETE /api/admins/:id. One admin login for the whole file: the login rate limit is 10 per IP.
const input = { firstName: 'Kim', lastName: 'Maes', password: 'geheim123' };
let agent;
before(async () => {
  agent = request.agent(app);
  await agent.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
});

async function createStaff(email, role = 'technieker') {
  const res = await agent.post('/api/admins').send({ ...input, email, role });
  assert.equal(res.status, 201);
  return res.body.id;
}

test('admin edits a staff account; a new password or role logs it out', async () => {
  const id = await createStaff('edit@example.com');
  const tech = request.agent(app);
  await tech.post('/api/login').send({ role: 'technieker', email: 'edit@example.com', password: 'geheim123' });
  assert.equal((await tech.get('/api/me')).status, 200);

  // Name only: password kept, session kept
  let res = await agent.put(`/api/admins/${id}`).send({ role: 'technieker', firstName: 'Ed', lastName: 'It', email: 'edit@example.com' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id, role: 'technieker', firstName: 'Ed', lastName: 'It', email: 'edit@example.com' });
  assert.equal((await tech.get('/api/me')).status, 200);

  // New password: old one stops working, sessions are gone
  res = await agent.put(`/api/admins/${id}`).send({ role: 'technieker', firstName: 'Ed', lastName: 'It', email: 'edit@example.com', password: 'nieuwwachtwoord' });
  assert.equal(res.status, 200);
  assert.equal((await tech.get('/api/me')).status, 401);
  const login = (password) => request(app).post('/api/login').send({ role: 'admin', email: 'edit@example.com', password });
  assert.equal((await login('geheim123')).status, 401);
  assert.equal((await login('nieuwwachtwoord')).status, 200);
});

test('staff account edit is validated', async () => {
  const id = await createStaff('valid@example.com');
  const res = await agent.put(`/api/admins/${id}`).send({ role: 'vrijwilliger', password: 'kort' });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys(res.body.error.fields).sort(), ['email', 'firstName', 'lastName', 'password', 'role']);

  const taken = await agent.put(`/api/admins/${id}`).send({ role: 'technieker', firstName: 'A', lastName: 'B', email: 'gwen@example.com' });
  assert.equal(taken.status, 409);

  assert.equal((await agent.put('/api/admins/999999').send({})).status, 404);
});

test('an admin cannot change their own role or delete themself', async () => {
  const me = (await agent.get('/api/me')).body;
  const body = { role: 'technieker', firstName: me.firstName, lastName: me.lastName, email: 'gwen@example.com' };
  assert.equal((await agent.put(`/api/admins/${me.id}`).send(body)).status, 409);
  assert.equal((await agent.put(`/api/admins/${me.id}`).send({ ...body, role: 'admin' })).status, 200);
  assert.equal((await agent.get('/api/me')).status, 200);
  assert.equal((await agent.delete(`/api/admins/${me.id}`)).status, 409);
});

test('admin deletes a staff account, not a volunteer', async () => {
  const id = await createStaff('weg@example.com');
  assert.equal((await agent.delete(`/api/admins/${id}`)).status, 204);
  assert.equal((await agent.delete(`/api/admins/${id}`)).status, 404);
  const login = await request(app).post('/api/login').send({ role: 'technieker', email: 'weg@example.com', password: 'geheim123' });
  assert.equal(login.status, 401);

  const volunteer = (await agent.get('/api/volunteers')).body[0];
  assert.equal((await agent.delete(`/api/admins/${volunteer.id}`)).status, 404);
});

test('only admins edit or delete staff accounts', async () => {
  const tech = request.agent(app);
  assert.equal((await tech.post('/api/login').send({ role: 'technieker', email: 'jens@example.com', password: 'secret' })).status, 200);
  assert.equal((await tech.put('/api/admins/1').send({})).status, 403);
  assert.equal((await tech.delete('/api/admins/1')).status, 403);
  assert.equal((await request(app).delete('/api/admins/1')).status, 401);
});

test('a role change logs that account out', async () => {
  const id = await createStaff('demote@example.com', 'admin');
  const other = request.agent(app);
  await other.post('/api/login').send({ role: 'admin', email: 'demote@example.com', password: 'geheim123' });
  assert.equal((await other.get('/api/me')).status, 200);

  const res = await agent.put(`/api/admins/${id}`).send({ role: 'technieker', firstName: 'Kim', lastName: 'Maes', email: 'demote@example.com' });
  assert.equal(res.status, 200);
  assert.equal((await other.get('/api/me')).status, 401);
});

// Last test: it changes the file's own admin password ('secret' is too short to set back)
test('an admin who changes their own password stays logged in', async () => {
  const me = (await agent.get('/api/me')).body;
  const body = { role: 'admin', firstName: me.firstName, lastName: me.lastName, email: 'gwen@example.com' };
  assert.equal((await agent.put(`/api/admins/${me.id}`).send({ ...body, password: 'nieuwgeheim' })).status, 200);
  assert.equal((await agent.get('/api/me')).status, 200);
  // An empty password means "unchanged"
  assert.equal((await agent.put(`/api/admins/${me.id}`).send({ ...body, password: '' })).status, 200);
  assert.equal((await agent.put(`/api/admins/${me.id}`).send({ ...body, password: 'secret12' })).status, 200);
  assert.equal((await agent.get('/api/me')).status, 200);
});
