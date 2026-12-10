// Price of each rental, calculated by POST /api/orders (constants/rental.js → rentalPrice).
// price_per_day is a copy of the buggy's price at order time, so later price changes don't alter it.
// Rentals made before this migration keep NULL.
export function up(db) {
  db.exec(`
    ALTER TABLE rentals ADD COLUMN price_per_day REAL;
    ALTER TABLE rentals ADD COLUMN days INTEGER;
    ALTER TABLE rentals ADD COLUMN price REAL;
    ALTER TABLE orders ADD COLUMN total_price REAL;
  `);
}
