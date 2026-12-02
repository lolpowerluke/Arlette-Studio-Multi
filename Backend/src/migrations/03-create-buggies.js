export function up(db) {
  db.exec(`
    CREATE TABLE buggies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'beschikbaar'
        CHECK (status IN ('beschikbaar', 'uitgeleend', 'te_herstellen', 'in_reparatie')),
      zone TEXT NOT NULL,
      max_weight_kg REAL NOT NULL,
      max_rental_months INTEGER NOT NULL,
      features TEXT NOT NULL DEFAULT '[]',
      images TEXT NOT NULL DEFAULT '[]',
      is_new INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}
