import { BUGGY_TYPES, BRAND_SHORTS, DEFAULT_BRANDS } from '../../constants/buggy.js';
import { SETTING_DEFAULTS } from '../../constants/settings.js';
import { typePrefix, defaultShort } from '../../utils/codes.js';

// ISO timestamp like SQLite's strftime default
const NOW = `(CONCAT(LEFT(DATE_FORMAT(UTC_TIMESTAMP(3), '%Y-%m-%dT%H:%i:%s.%f'), 23), 'Z'))`;
const TABLE = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

// Same end state as the SQLite migrations 01–13
export async function up(db) {
  await db.exec(`
    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'vrijwilliger')),
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      name VARCHAR(255) UNIQUE,
      password_hash VARCHAR(255),
      code CHAR(6) UNIQUE CHECK (code IS NULL OR code REGEXP '^[0-9]{6}$'),
      municipality VARCHAR(255) NOT NULL DEFAULT '',
      photo VARCHAR(255),
      created_at VARCHAR(30) NOT NULL DEFAULT ${NOW}
    ) ${TABLE};

    CREATE TABLE sessions (
      id CHAR(64) PRIMARY KEY,
      user_id INT NOT NULL,
      expires_at VARCHAR(30) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ${TABLE};

    CREATE TABLE buggies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(32) NOT NULL UNIQUE,
      intake_id VARCHAR(255) NOT NULL DEFAULT '',
      name VARCHAR(255) NOT NULL,
      type VARCHAR(255) NOT NULL DEFAULT 'plooibuggy',
      brand VARCHAR(255) NOT NULL,
      model VARCHAR(255) NOT NULL DEFAULT '',
      color VARCHAR(50),
      seat_type VARCHAR(50),
      status VARCHAR(20) NOT NULL DEFAULT 'beschikbaar'
        CHECK (status IN ('beschikbaar', 'uitgeleend', 'te_herstellen', 'in_reparatie')),
      zone VARCHAR(255) NOT NULL,
      max_weight_kg DOUBLE NOT NULL,
      max_rental_months INT NOT NULL,
      compatible_with TEXT NOT NULL DEFAULT ('[]'),
      price_per_day DOUBLE NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT (''),
      images TEXT NOT NULL DEFAULT ('[]'),
      is_new TINYINT NOT NULL DEFAULT 0,
      created_at VARCHAR(30) NOT NULL DEFAULT ${NOW}
    ) ${TABLE};

    CREATE TABLE settings (
      \`key\` VARCHAR(255) PRIMARY KEY,
      value TEXT NOT NULL
    ) ${TABLE};

    CREATE TABLE orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      volunteer_id INT,
      contact_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      created_at VARCHAR(30) NOT NULL DEFAULT ${NOW},
      FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE SET NULL
    ) ${TABLE};

    CREATE TABLE rentals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT,
      buggy_id INT NOT NULL,
      volunteer_id INT,
      contact_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      start_date VARCHAR(10) NOT NULL,
      end_date VARCHAR(10),
      months INT,
      created_at VARCHAR(30) NOT NULL DEFAULT ${NOW},
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (buggy_id) REFERENCES buggies(id) ON DELETE CASCADE,
      FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE SET NULL
    ) ${TABLE};

    CREATE TABLE brands (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      short VARCHAR(3) UNIQUE,
      last_number INT NOT NULL DEFAULT 0
    ) ${TABLE};

    CREATE TABLE buggy_types (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      prefix VARCHAR(2) NOT NULL UNIQUE
    ) ${TABLE};

    CREATE TABLE feature_categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE
    ) ${TABLE};

    CREATE TABLE features (
      id INT AUTO_INCREMENT PRIMARY KEY,
      category_id INT NOT NULL,
      label VARCHAR(255) NOT NULL,
      info TEXT NOT NULL DEFAULT (''),
      UNIQUE (category_id, label),
      FOREIGN KEY (category_id) REFERENCES feature_categories(id)
    ) ${TABLE};

    CREATE TABLE buggy_features (
      buggy_id INT NOT NULL,
      feature_id INT NOT NULL,
      PRIMARY KEY (buggy_id, feature_id),
      FOREIGN KEY (buggy_id) REFERENCES buggies(id) ON DELETE CASCADE,
      FOREIGN KEY (feature_id) REFERENCES features(id) ON DELETE CASCADE
    ) ${TABLE}
  `);

  for (const name of BUGGY_TYPES) {
    await db.run('INSERT INTO buggy_types (name, prefix) VALUES (?, ?)', name, typePrefix(name));
  }

  const taken = new Set(DEFAULT_BRANDS.map((n) => BRAND_SHORTS[n]).filter(Boolean));
  for (const name of DEFAULT_BRANDS) {
    let short = BRAND_SHORTS[name];
    if (!short) taken.add((short = defaultShort(name, (s) => taken.has(s))));
    await db.run('INSERT INTO brands (name, short) VALUES (?, ?)', name, short);
  }

  for (const key of ['maxBufferDays', 'maxRentalDays']) {
    await db.run('INSERT INTO settings (`key`, value) VALUES (?, ?)', key, JSON.stringify(SETTING_DEFAULTS[key]));
  }
}
