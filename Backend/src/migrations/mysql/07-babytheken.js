// Same as SQLite 19-babytheken.
const TABLE = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
const NOW = `(CONCAT(LEFT(DATE_FORMAT(UTC_TIMESTAMP(3), '%Y-%m-%dT%H:%i:%s.%f'), 23), 'Z'))`;

export async function up(db) {
  await db.exec(`
    CREATE TABLE babytheken (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      address VARCHAR(255) NOT NULL DEFAULT '',
      created_at VARCHAR(30) NOT NULL DEFAULT ${NOW}
    ) ${TABLE};
    ALTER TABLE users ADD COLUMN babytheek_id INT, ADD FOREIGN KEY (babytheek_id) REFERENCES babytheken(id) ON DELETE SET NULL;
    ALTER TABLE orders ADD COLUMN babytheek_id INT, ADD FOREIGN KEY (babytheek_id) REFERENCES babytheken(id) ON DELETE SET NULL
  `);
  await db.run("INSERT IGNORE INTO settings (`key`, value) VALUES ('arletteEmail', '\"\"')");
}
