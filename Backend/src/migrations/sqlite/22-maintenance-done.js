// Which of the repair and cleaning were done in onderhoud, so the werkplaats can tick them off
// (needs_* false alone can't tell "done" from "never needed")
export function up(db) {
  db.exec(`
    ALTER TABLE buggies ADD COLUMN repair_done INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN cleaning_done INTEGER NOT NULL DEFAULT 0;
  `);
}
