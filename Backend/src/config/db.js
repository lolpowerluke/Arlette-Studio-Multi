import fs from 'node:fs';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import env from '../utils/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const txConn = new AsyncLocalStorage();

// "@name" placeholders → "?" with ordered values
function bind(sql, params) {
  const [first] = params;
  const named = params.length === 1 && first && typeof first === 'object' && !Array.isArray(first);
  const values = [];
  const text = named ? sql.replace(/@(\w+)/g, (_, key) => (values.push(first[key]), '?')) : sql;
  return [text, (named ? values : params).map((v) => v ?? null)];
}

async function openSqlite() {
  const { default: Database } = await import('better-sqlite3');
  fs.mkdirSync(path.dirname(env.db.path), { recursive: true });
  const raw = new Database(env.db.path);
  raw.pragma('journal_mode = WAL');
  raw.pragma('foreign_keys = ON');

  const conn = {
    get: async (sql, v) => raw.prepare(sql).get(...v),
    all: async (sql, v) => raw.prepare(sql).all(...v),
    run: async (sql, v) => {
      const r = raw.prepare(sql).run(...v);
      return { id: Number(r.lastInsertRowid), changes: r.changes };
    },
    exec: async (sql) => raw.exec(sql),
  };

  // One connection: queries outside a transaction wait for it
  let lock = Promise.resolve();
  return {
    raw,
    conn: async () => (await lock, conn),
    async transaction(fn) {
      let release;
      const prev = lock;
      lock = new Promise((r) => (release = r));
      await prev;
      try {
        raw.exec('BEGIN');
        const result = await txConn.run(conn, fn);
        raw.exec('COMMIT');
        return result;
      } catch (err) {
        if (raw.inTransaction) raw.exec('ROLLBACK');
        throw err;
      } finally {
        release();
      }
    },
    close: async () => raw.close(),
  };
}

async function openMysql() {
  const { default: mysql } = await import('mysql2/promise');
  const pool = mysql.createPool({ ...env.db.mysql, charset: 'utf8mb4_unicode_ci', connectionLimit: 10 });

  const wrap = (c) => ({
    get: async (sql, v) => (await c.query(sql, v))[0][0],
    all: async (sql, v) => (await c.query(sql, v))[0],
    run: async (sql, v) => {
      const [r] = await c.query(sql, v);
      return { id: Number(r.insertId), changes: r.affectedRows };
    },
    // No multi-statement support: split on ";"
    exec: async (sql) => {
      for (const s of sql.split(';').map((x) => x.trim()).filter(Boolean)) await c.query(s);
    },
  });
  const poolConn = wrap(pool);

  return {
    conn: async () => poolConn,
    async transaction(fn) {
      const c = await pool.getConnection();
      try {
        await c.beginTransaction();
        const result = await txConn.run(wrap(c), fn);
        await c.commit();
        return result;
      } catch (err) {
        await c.rollback();
        throw err;
      } finally {
        c.release();
      }
    },
    close: () => pool.end(),
  };
}

const engine = env.db.engine === 'mysql' ? await openMysql() : await openSqlite();

// MySQL tables use a case-insensitive collation already
const dialect = (sql) => (env.db.engine === 'mysql' ? sql.replace(/\s+COLLATE\s+NOCASE/gi, '') : sql);

async function call(method, sql, params) {
  const [text, values] = bind(dialect(sql), params);
  const conn = txConn.getStore() ?? (await engine.conn());
  return conn[method](text, values);
}

const db = {
  engine: env.db.engine,
  get: (sql, ...params) => call('get', sql, params),
  all: (sql, ...params) => call('all', sql, params),
  /** Resolves to { id: last insert id, changes }. */
  run: (sql, ...params) => call('run', sql, params),
  exec: async (sql) => (txConn.getStore() ?? (await engine.conn())).exec(dialect(sql)),
  // Nested calls join the outer transaction
  transaction: (fn) => (txConn.getStore() ? fn() : engine.transaction(fn)),
  close: () => engine.close(),
};

const MIGRATIONS_TABLE = {
  sqlite: `CREATE TABLE IF NOT EXISTS migrations (
    name TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  mysql: `CREATE TABLE IF NOT EXISTS migrations (
    name VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
};

// Each engine has its own migrations folder
export async function migrate() {
  await db.exec(MIGRATIONS_TABLE[db.engine]);

  const dir = path.join(__dirname, '../migrations', db.engine);
  if (!fs.existsSync(dir)) return;

  const applied = new Set((await db.all('SELECT name FROM migrations')).map((r) => r.name));
  const files = fs.readdirSync(dir).filter((f) => /^\d+-.+\.js$/.test(f)).sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const mod = await import(pathToFileURL(path.join(dir, file)).href);

    if (db.engine === 'sqlite') {
      // SQLite migrations get the sync better-sqlite3 handle
      engine.raw.transaction(() => {
        mod.up(engine.raw);
        engine.raw.prepare('INSERT INTO migrations (name) VALUES (?)').run(file);
      })();
    } else {
      await mod.up(db);
      await db.run('INSERT INTO migrations (name) VALUES (?)', file);
    }
    console.log(`migrated: ${file}`);
  }
}

export default db;
