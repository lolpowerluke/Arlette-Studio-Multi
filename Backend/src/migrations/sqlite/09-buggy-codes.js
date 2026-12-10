import { BUGGY_TYPES, BRAND_SHORTS } from '../../constants/buggy.js';
import { typePrefix, defaultShort } from '../../utils/codes.js';

// Buggy ID = type prefix + brand short + per-brand counter
export function up(db) {
  db.exec(`
    CREATE TABLE buggy_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      prefix TEXT NOT NULL UNIQUE
    );
    ALTER TABLE brands ADD COLUMN short TEXT;
    ALTER TABLE brands ADD COLUMN last_number INTEGER NOT NULL DEFAULT 0;
  `);

  const insertType = db.prepare('INSERT INTO buggy_types (name, prefix) VALUES (?, ?)');
  for (const name of BUGGY_TYPES) insertType.run(name, typePrefix(name));

  const setShort = db.prepare('UPDATE brands SET short = ? WHERE id = ?');
  const taken = (s) => db.prepare('SELECT 1 FROM brands WHERE short = ?').get(s);
  const brands = db.prepare('SELECT id, name FROM brands ORDER BY id').all();
  for (const { id, name } of brands) if (BRAND_SHORTS[name]) setShort.run(BRAND_SHORTS[name], id);
  for (const { id, name } of brands) if (!BRAND_SHORTS[name]) setShort.run(defaultShort(name, taken), id);

  db.exec('CREATE UNIQUE INDEX brands_short ON brands (short)');
}
