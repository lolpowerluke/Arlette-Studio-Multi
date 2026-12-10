import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './setup.js';

const input = { firstName: 'Kim', lastName: 'Maes', email: 'kim@example.com', password: 'geheim123' };

async function adminAgent() {
  const agent = request.agent(app);
  await agent.post('/api/login').send({ role: 'admin', email: 'gwen@example.com', password: 'secret' });
  return agent;
}

test('admin creates an admin who can log in', async () => {
  const agent = await adminAgent();
  const res = await agent.post('/api/admins').send(input);
  assert.equal(res.status, 201);
  assert.deepEqual(res.body, { id: res.body.id, role: 'admin', firstName: 'Kim', lastName: 'Maes' });

  const login = await request(app).post('/api/login').send({ role: 'admin', email: 'KIM@example.com ', password: 'geheim123' });
  assert.equal(login.status, 200);

  assert.equal((await agent.post('/api/admins').send(input)).status, 409);
});

test('invalid admin input is rejected', async () => {
  const agent = await adminAgent();
  const res = await agent.post('/api/admins').send({ password: 'kort' });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys(res.body.error.fields).sort(), ['email', 'firstName', 'lastName', 'password']);
});

test('only admins can create admins', async () => {
  assert.equal((await request(app).post('/api/admins').send(input)).status, 401);

  const agent = request.agent(app);
  await agent.post('/api/login').send({ role: 'vrijwilliger', code: '075647' });
  assert.equal((await agent.post('/api/admins').send(input)).status, 403);
});
