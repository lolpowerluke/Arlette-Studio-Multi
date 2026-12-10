// Rental flow: rentals get a status (gereserveerd → klaar → opgehaald → terug → afgerond),
// buggies get the inspection/scrap statuses and repair/cleaning flags.
// The buggies.status CHECK is edited in place, like 17-technieker-role.
const OLD = "status IN ('beschikbaar', 'uitgeleend', 'te_herstellen', 'in_reparatie')";
const NEW = "status IN ('beschikbaar', 'gereserveerd', 'uitgeleend', 'te_inspecteren', 'te_herstellen', "
  + "'in_reparatie', 'af_te_schrijven', 'afgeschreven')";

function widenStatusCheck(db) {
  const { sql } = db.prepare("SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'buggies'").get();
  if (!sql.includes(OLD)) throw new Error('buggies.status CHECK not found, migrate by hand');

  const version = db.pragma('schema_version', { simple: true });
  db.unsafeMode(true);
  try {
    db.pragma('writable_schema = ON');
    db.prepare("UPDATE sqlite_schema SET sql = ? WHERE type = 'table' AND name = 'buggies'").run(sql.replace(OLD, NEW));
    db.pragma(`schema_version = ${version + 1}`);
    db.pragma('writable_schema = OFF');
  } finally {
    db.unsafeMode(false);
  }
}

export function up(db) {
  widenStatusCheck(db);
  db.exec(`
    ALTER TABLE buggies ADD COLUMN needs_repair INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN needs_cleaning INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN scrapped_at TEXT;
    ALTER TABLE rentals ADD COLUMN status TEXT NOT NULL DEFAULT 'gereserveerd'
      CHECK (status IN ('gereserveerd', 'klaar', 'opgehaald', 'terug', 'afgerond', 'geannuleerd'));
    ALTER TABLE rentals ADD COLUMN returned_at TEXT;
  `);
  backfill((sql, ...v) => db.prepare(sql).run(...v));
}

// Started rentals of a lent buggy are out (also when overdue); other ended rentals are done;
// the rest is reserved, and so is their buggy.
export function backfill(run, today = new Date().toISOString().slice(0, 10)) {
  run(`UPDATE rentals SET status = 'opgehaald' WHERE start_date <= ?
    AND buggy_id IN (SELECT id FROM buggies WHERE status = 'uitgeleend')`, today);
  run(`UPDATE rentals SET status = 'afgerond', returned_at = COALESCE(end_date, start_date)
    WHERE status = 'gereserveerd' AND COALESCE(end_date, start_date) < ?`, today);
  run(`UPDATE buggies SET status = 'gereserveerd' WHERE status = 'beschikbaar'
    AND id IN (SELECT buggy_id FROM rentals WHERE status = 'gereserveerd')`);
  run("UPDATE buggies SET needs_repair = 1 WHERE status IN ('te_herstellen', 'in_reparatie')");
}
