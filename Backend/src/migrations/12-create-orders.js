// Orders group several rentals placed from the volunteer's cart
export function up(db) {
  db.exec(`
    CREATE TABLE orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      volunteer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    ALTER TABLE rentals ADD COLUMN order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE;
    ALTER TABLE rentals ADD COLUMN end_date TEXT;
    ALTER TABLE rentals ADD COLUMN months INTEGER;
  `);
}
