import { typePrefix, defaultShort } from '../../utils/codes.js';

// Buggy type/brand as foreign keys, "past met" as a link table,
// rentals without the order's contact copy, end_date and days, plus indexes.

// Adds NOT NULL to a column, like 18-rental-flow edits a CHECK
function setNotNull(db, table, columns) {
  let { sql } = db.prepare("SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = ?").get(table);
  for (const col of columns) {
    const from = `${col} INTEGER REFERENCES`;
    if (!sql.includes(from)) throw new Error(`${table}.${col} not found, migrate by hand`);
    sql = sql.replace(from, `${col} INTEGER NOT NULL REFERENCES`);
  }
  const version = db.pragma('schema_version', { simple: true });
  db.unsafeMode(true);
  try {
    db.pragma('writable_schema = ON');
    db.prepare("UPDATE sqlite_schema SET sql = ? WHERE type = 'table' AND name = ?").run(sql, table);
    db.pragma(`schema_version = ${version + 1}`);
    db.pragma('writable_schema = OFF');
  } finally {
    db.unsafeMode(false);
  }
}

// Types and brands used by a buggy but missing from their list
export function missingTypesAndBrands(buggies, types, brands) {
  const has = (list, name) => list.some((x) => x.name.toLowerCase() === name.toLowerCase());
  const prefixes = new Set(types.map((t) => t.prefix));
  const shorts = new Set(brands.map((b) => b.short));
  const newTypes = [];
  const newBrands = [];
  for (const { type, brand } of buggies) {
    if (!has(types, type) && !has(newTypes, type)) {
      let prefix = typePrefix(type).padEnd(2, 'X');
      for (let i = 0; prefixes.has(prefix); i++) prefix = prefix[0] + String.fromCharCode(65 + i);
      prefixes.add(prefix);
      newTypes.push({ name: type, prefix });
    }
    if (!has(brands, brand) && !has(newBrands, brand)) {
      const short = defaultShort(brand, (s) => shorts.has(s));
      shorts.add(short);
      newBrands.push({ name: brand, short });
    }
  }
  return { newTypes, newBrands };
}

// Both directions of every existing "past met" pair
export function compatiblePairs(buggies) {
  const ids = new Set(buggies.map((b) => b.id));
  const pairs = [];
  for (const { id, compatible_with: list } of buggies) {
    for (const other of JSON.parse(list)) {
      if (other !== id && ids.has(other)) pairs.push([id, other], [other, id]);
    }
  }
  return pairs;
}

export function up(db) {
  // Buggy type and brand
  const buggies = db.prepare('SELECT id, type, brand, compatible_with FROM buggies').all();
  const { newTypes, newBrands } = missingTypesAndBrands(
    buggies, db.prepare('SELECT name, prefix FROM buggy_types').all(), db.prepare('SELECT name, short FROM brands').all(),
  );
  for (const t of newTypes) db.prepare('INSERT INTO buggy_types (name, prefix) VALUES (?, ?)').run(t.name, t.prefix);
  for (const b of newBrands) db.prepare('INSERT INTO brands (name, short) VALUES (?, ?)').run(b.name, b.short);

  db.exec(`
    ALTER TABLE buggies ADD COLUMN type_id INTEGER REFERENCES buggy_types(id) ON DELETE RESTRICT;
    ALTER TABLE buggies ADD COLUMN brand_id INTEGER REFERENCES brands(id) ON DELETE RESTRICT;
    UPDATE buggies SET
      type_id = (SELECT id FROM buggy_types WHERE name = buggies.type COLLATE NOCASE),
      brand_id = (SELECT id FROM brands WHERE name = buggies.brand COLLATE NOCASE);
  `);
  if (db.prepare('SELECT 1 FROM buggies WHERE type_id IS NULL OR brand_id IS NULL').get()) {
    throw new Error('buggy without type or brand, migrate by hand');
  }

  // "Past met"
  db.exec(`
    CREATE TABLE buggy_compatibility (
      buggy_id INTEGER NOT NULL REFERENCES buggies(id) ON DELETE CASCADE,
      other_id INTEGER NOT NULL REFERENCES buggies(id) ON DELETE CASCADE,
      PRIMARY KEY (buggy_id, other_id),
      CHECK (buggy_id <> other_id)
    );
  `);
  const link = db.prepare('INSERT OR IGNORE INTO buggy_compatibility (buggy_id, other_id) VALUES (?, ?)');
  for (const [a, b] of compatiblePairs(buggies)) link.run(a, b);

  db.exec(`
    ALTER TABLE buggies DROP COLUMN type;
    ALTER TABLE buggies DROP COLUMN brand;
    ALTER TABLE buggies DROP COLUMN compatible_with;
  `);
  setNotNull(db, 'buggies', ['type_id', 'brand_id']);

  // Legacy rentals without an order get one of their own
  const legacy = db.prepare('SELECT * FROM rentals WHERE order_id IS NULL').all();
  const insertOrder = db.prepare(`
    INSERT INTO orders (volunteer_id, babytheek_id, contact_name, email, phone, total_price, created_at)
    VALUES (?, (SELECT babytheek_id FROM users WHERE id = ?), ?, ?, ?, ?, ?)
  `);
  for (const r of legacy) {
    const { lastInsertRowid } = insertOrder.run(
      r.volunteer_id, r.volunteer_id, r.contact_name, r.email, r.phone, r.price, r.created_at,
    );
    db.prepare('UPDATE rentals SET order_id = ? WHERE id = ?').run(lastInsertRowid, r.id);
  }

  // Nothing references rentals, so it can be rebuilt
  db.exec(`
    CREATE TABLE rentals_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      buggy_id INTEGER NOT NULL REFERENCES buggies(id) ON DELETE CASCADE,
      start_date TEXT NOT NULL,
      months INTEGER,
      price_per_day INTEGER,
      price INTEGER,
      status TEXT NOT NULL DEFAULT 'gereserveerd'
        CHECK (status IN ('gereserveerd', 'klaar', 'opgehaald', 'terug', 'afgerond', 'geannuleerd')),
      returned_at TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    INSERT INTO rentals_new (id, order_id, buggy_id, start_date, months, price_per_day, price, status, returned_at, created_at)
      SELECT id, order_id, buggy_id, start_date, months, price_per_day, price, status, returned_at, created_at FROM rentals;
    DROP TABLE rentals;
    ALTER TABLE rentals_new RENAME TO rentals;

    CREATE INDEX rentals_order_id ON rentals(order_id);
    CREATE INDEX rentals_buggy_status ON rentals(buggy_id, status);
    CREATE INDEX rentals_status ON rentals(status);
    CREATE INDEX buggies_status ON buggies(status);
    CREATE INDEX buggies_type_id ON buggies(type_id);
    CREATE INDEX buggies_brand_id ON buggies(brand_id);
    CREATE INDEX buggy_features_feature_id ON buggy_features(feature_id);
    CREATE INDEX buggy_compatibility_other_id ON buggy_compatibility(other_id);
    CREATE INDEX sessions_user_id ON sessions(user_id);
    CREATE INDEX sessions_expires_at ON sessions(expires_at);
    CREATE INDEX orders_volunteer_id ON orders(volunteer_id);
    CREATE INDEX orders_babytheek_id ON orders(babytheek_id);
    CREATE INDEX users_babytheek_id ON users(babytheek_id);
  `);
}
