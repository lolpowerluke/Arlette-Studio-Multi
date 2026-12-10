export function up(db) {
  db.exec(`
    CREATE TABLE rentals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buggy_id INTEGER NOT NULL REFERENCES buggies(id) ON DELETE CASCADE,
      volunteer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      start_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}
