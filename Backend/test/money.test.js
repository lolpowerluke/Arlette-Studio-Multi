import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatEuros } from '../src/utils/money.js';

test('formatEuros matches the frontend: sign attached, decimals only when needed', () => {
  assert.equal(formatEuros(15), '€15');
  assert.equal(formatEuros(15.6), '€15,60');
  assert.equal(formatEuros(0.7), '€0,70');
  assert.equal(formatEuros(14.999), '€15');
});
