// Setting minimumPrice in cents instead of euros
export function up(db) {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'minimumPrice'").get();
  if (!row) return;
  const cents = Math.round(JSON.parse(row.value) * 100);
  db.prepare("UPDATE settings SET value = ? WHERE key = 'minimumPrice'").run(JSON.stringify(cents));
}
