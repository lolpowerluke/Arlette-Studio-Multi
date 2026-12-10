export function up(db) {
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL CHECK (role IN ('admin', 'vrijwilliger')),
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      name TEXT UNIQUE,
      password_hash TEXT,
      code TEXT UNIQUE CHECK (code IS NULL OR (length(code) = 6 AND code GLOB '[0-9][0-9][0-9][0-9][0-9][0-9]')),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}
