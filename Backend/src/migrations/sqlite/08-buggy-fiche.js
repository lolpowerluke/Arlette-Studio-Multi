import { DEFAULT_BRANDS } from '../../constants/buggy.js';

// Product fiche: intake ID, type, model, kleur, type zitje, past met, prijs per dag, omschrijving.
// Brands move to their own admin-managed table (buggies keep the brand name as text).
export function up(db) {
  db.exec(`
    ALTER TABLE buggies ADD COLUMN intake_id TEXT NOT NULL DEFAULT '';
    ALTER TABLE buggies ADD COLUMN type TEXT NOT NULL DEFAULT 'plooibuggy';
    ALTER TABLE buggies ADD COLUMN model TEXT NOT NULL DEFAULT '';
    ALTER TABLE buggies ADD COLUMN color TEXT;
    ALTER TABLE buggies ADD COLUMN seat_type TEXT;
    ALTER TABLE buggies ADD COLUMN compatible_with TEXT NOT NULL DEFAULT '[]';
    ALTER TABLE buggies ADD COLUMN price_per_day REAL NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN description TEXT NOT NULL DEFAULT '';

    CREATE TABLE brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE
    );
  `);

  const insert = db.prepare('INSERT OR IGNORE INTO brands (name) VALUES (?)');
  for (const name of DEFAULT_BRANDS) insert.run(name);
  // Keep every brand already in use selectable
  for (const { brand } of db.prepare('SELECT DISTINCT brand FROM buggies').all()) insert.run(brand);
}
