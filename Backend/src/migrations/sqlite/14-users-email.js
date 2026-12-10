// Admins log in with an email instead of a name
export function up(db) {
  db.exec('ALTER TABLE users RENAME COLUMN name TO email');
}
