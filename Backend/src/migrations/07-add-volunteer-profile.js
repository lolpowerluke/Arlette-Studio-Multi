export function up(db) {
  db.exec(`
    ALTER TABLE users ADD COLUMN municipality TEXT NOT NULL DEFAULT '';
    ALTER TABLE users ADD COLUMN photo TEXT;
  `);
}
