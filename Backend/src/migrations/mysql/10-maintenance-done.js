// Same as SQLite 22-maintenance-done.
export async function up(db) {
  await db.exec(`
    ALTER TABLE buggies
      ADD COLUMN repair_done TINYINT NOT NULL DEFAULT 0,
      ADD COLUMN cleaning_done TINYINT NOT NULL DEFAULT 0
  `);
}
