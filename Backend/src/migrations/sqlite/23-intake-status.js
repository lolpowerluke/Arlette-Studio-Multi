// New buggies wait in 'intake' (werkplaats) until they pass the same inspection as a returned buggy.
// The buggies.status CHECK is edited in place, like 18-rental-flow.
const OLD = "'af_te_schrijven', 'afgeschreven')";
const NEW = "'af_te_schrijven', 'afgeschreven', 'intake')";

export function up(db) {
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
