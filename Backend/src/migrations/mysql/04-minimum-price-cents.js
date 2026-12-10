// Same as SQLite 16-minimum-price-cents
export async function up(db) {
  const row = await db.get("SELECT value FROM settings WHERE `key` = 'minimumPrice'");
  if (!row) return;
  const cents = Math.round(JSON.parse(row.value) * 100);
  await db.run("UPDATE settings SET value = ? WHERE `key` = 'minimumPrice'", JSON.stringify(cents));
}
