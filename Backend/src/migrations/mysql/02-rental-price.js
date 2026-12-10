// Same as SQLite 14-rental-price: price of each rental and the order total, set by POST /api/orders.
// Rentals made before this migration keep NULL.
export async function up(db) {
  await db.exec(`
    ALTER TABLE rentals ADD COLUMN price_per_day DOUBLE;
    ALTER TABLE rentals ADD COLUMN days INT;
    ALTER TABLE rentals ADD COLUMN price DOUBLE;
    ALTER TABLE orders ADD COLUMN total_price DOUBLE
  `);
}
