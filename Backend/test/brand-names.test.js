import { test } from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import { up } from '../src/migrations/sqlite/24-brand-names.js';

test('brand rename migration fixes old spellings, keeps an existing new name', () => {
  const db = new Database(':memory:');
  db.exec('CREATE TABLE brands (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE)');
  const add = db.prepare('INSERT INTO brands (name) VALUES (?)');
  for (const n of ['McClaren', 'Maxi Cosi', 'Maxi-Cosi', 'Mountain buggy', 'Bugaboo']) add.run(n);
  up(db);
  const names = db.prepare('SELECT name FROM brands ORDER BY name').all().map((r) => r.name);
  assert.deepEqual(names, ['Bugaboo', 'Maclaren', 'Maxi Cosi', 'Maxi-Cosi', 'Mountain Buggy']);
});
