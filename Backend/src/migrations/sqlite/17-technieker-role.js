// Adds the 'technieker' role to the users.role CHECK constraint.
// SQLite can't alter a CHECK, and rebuilding users would fire the ON DELETE
// actions of sessions/rentals/orders (foreign keys are on), so the stored
// table definition is edited in place. That is safe for a CHECK change:
// https://www.sqlite.org/lang_altertable.html#otheralter
const OLD = "role IN ('admin', 'vrijwilliger')";
const NEW = "role IN ('admin', 'technieker', 'vrijwilliger')";

export function up(db) {
  const { sql } = db.prepare("SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'users'").get();
  if (!sql.includes(OLD)) throw new Error('users.role CHECK not found, migrate by hand');

  const version = db.pragma('schema_version', { simple: true });
  db.unsafeMode(true);
  try {
    db.pragma('writable_schema = ON');
    db.prepare("UPDATE sqlite_schema SET sql = ? WHERE type = 'table' AND name = 'users'").run(sql.replace(OLD, NEW));
    db.pragma(`schema_version = ${version + 1}`);
    db.pragma('writable_schema = OFF');
  } finally {
    db.unsafeMode(false);
  }
}
