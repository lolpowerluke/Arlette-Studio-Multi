import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './setup.js';

test('unknown route returns NOT_FOUND shape', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.deepEqual(Object.keys(res.body.error).sort(), ['code', 'message']);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('validation errors include fields', async () => {
  const res = await request(app).post('/api/login').send({ role: 'vrijwilliger', code: '12' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.ok(res.body.error.fields.code);
});

test('malformed JSON is a validation error', async () => {
  const res = await request(app)
    .post('/api/login')
    .set('Content-Type', 'application/json')
    .send('{bad');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('protected route without cookie is UNAUTHENTICATED', async () => {
  const res = await request(app).get('/api/buggies');
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHENTICATED');
});

test('theme is public', async () => {
  const res = await request(app).get('/api/theme');
  assert.equal(res.status, 200);
});
