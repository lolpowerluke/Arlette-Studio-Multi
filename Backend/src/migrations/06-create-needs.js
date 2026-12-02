export function up(db) {
  db.exec(`
    CREATE TABLE needs (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      category TEXT NOT NULL,
      info TEXT NOT NULL,
      features TEXT NOT NULL DEFAULT '[]'
    )
  `);
}
