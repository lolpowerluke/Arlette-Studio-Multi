// Admins log in with an email instead of a name
export async function up(db) {
  await db.exec('ALTER TABLE users RENAME COLUMN name TO email');
}
