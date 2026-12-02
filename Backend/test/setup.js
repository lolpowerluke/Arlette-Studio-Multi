import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcrypt';

// Isolated database per test run
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arlette-test-'));
Object.assign(process.env, {
  PORT: '0',
  NODE_ENV: 'test',
  BASE_URL: 'http://localhost',
  FRONTEND_URL: 'http://localhost:5173',
  DB_PATH: path.join(dir, 'test.db'),
  UPLOAD_DIR: path.join(dir, 'uploads'),
});

const { default: app } = await import('../src/app.js');
const { default: db } = await import('../src/config/db.js');

db.prepare(`
  INSERT INTO users (role, first_name, last_name, name, password_hash)
  VALUES ('admin', 'Gwen', 'Admin', 'Gwen', ?)
`).run(await bcrypt.hash('secret', 4));
db.prepare(`
  INSERT INTO users (role, first_name, last_name, code) VALUES ('vrijwilliger', 'Jan', 'Allen', '075647')
`).run();

export { app, db };
