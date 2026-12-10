// Prices as integer cents instead of REAL euros
const COLUMNS = [
  ['buggies', 'price_per_day', 'INTEGER NOT NULL DEFAULT 0'],
  ['rentals', 'price_per_day', 'INTEGER'],
  ['rentals', 'price', 'INTEGER'],
  ['orders', 'total_price', 'INTEGER'],
];

export function up(db) {
  for (const [table, col, type] of COLUMNS) {
    db.exec(`
      ALTER TABLE ${table} ADD COLUMN ${col}_cents ${type};
      UPDATE ${table} SET ${col}_cents = CAST(ROUND(${col} * 100) AS INTEGER) WHERE ${col} IS NOT NULL;
      ALTER TABLE ${table} DROP COLUMN ${col};
      ALTER TABLE ${table} RENAME COLUMN ${col}_cents TO ${col};
    `);
  }
}
