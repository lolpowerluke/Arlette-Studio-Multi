// Same as SQLite 21-scrap-reason.
export async function up(db) {
  await db.exec('ALTER TABLE buggies ADD COLUMN scrap_reason VARCHAR(500)');
}
