// Same as SQLite 23-intake-status: buggies_status_check (from 06-rental-flow) gets 'intake'.
export async function up(db) {
  await db.exec(`
    ALTER TABLE buggies DROP CONSTRAINT buggies_status_check;
    ALTER TABLE buggies ADD CONSTRAINT buggies_status_check CHECK (status IN ('beschikbaar', 'gereserveerd',
      'uitgeleend', 'te_inspecteren', 'te_herstellen', 'in_reparatie', 'af_te_schrijven', 'afgeschreven', 'intake'))
  `);
}
