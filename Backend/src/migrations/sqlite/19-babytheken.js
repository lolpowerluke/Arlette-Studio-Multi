// Babytheken get the rental mails of their volunteers. A volunteer belongs to one, an order copies it.
// arletteEmail: Arlette's own address for the rental mails ("" = none).
export function up(db) {
  db.exec(`
    CREATE TABLE babytheken (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    ALTER TABLE users ADD COLUMN babytheek_id INTEGER REFERENCES babytheken(id) ON DELETE SET NULL;
    ALTER TABLE orders ADD COLUMN babytheek_id INTEGER REFERENCES babytheken(id) ON DELETE SET NULL;
  `);
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('arletteEmail', '\"\"')").run();
}
