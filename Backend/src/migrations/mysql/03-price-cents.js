// Same as SQLite 15-price-cents: prices as integer cents
export async function up(db) {
  await db.exec(`
    UPDATE buggies SET price_per_day = ROUND(price_per_day * 100);
    UPDATE rentals SET price_per_day = ROUND(price_per_day * 100), price = ROUND(price * 100);
    UPDATE orders SET total_price = ROUND(total_price * 100);
    ALTER TABLE buggies MODIFY price_per_day INT NOT NULL DEFAULT 0;
    ALTER TABLE rentals MODIFY price_per_day INT, MODIFY price INT;
    ALTER TABLE orders MODIFY total_price INT
  `);
}
