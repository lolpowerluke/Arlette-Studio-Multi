// Old feature keys → label; category and info come from needs
const LABELS = {
  zandstrand_geschikt: 'Geschikt voor zandstrand',
  uitneembare_veiligheidsbeugel: 'Uitneembare veiligheidsbeugel',
  trap_stoeprandvriendelijk: 'Trap- en stoeprandvriendelijk',
  opvouwbaar: 'Opvouwbaar',
  kan_in_auto: 'Past in de auto',
  extra_opbergruimte: 'Extra opbergruimte',
  afneembare_wasbare_bekleding: 'Afneembare, wasbare bekleding',
};

// Features and needs merge into one admin-managed table
export function up(db) {
  db.exec(`
    CREATE TABLE feature_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE
    );
    CREATE TABLE features (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES feature_categories(id),
      label TEXT NOT NULL COLLATE NOCASE,
      info TEXT NOT NULL DEFAULT '',
      UNIQUE (category_id, label)
    );
    CREATE TABLE buggy_features (
      buggy_id INTEGER NOT NULL REFERENCES buggies(id) ON DELETE CASCADE,
      feature_id INTEGER NOT NULL REFERENCES features(id) ON DELETE CASCADE,
      PRIMARY KEY (buggy_id, feature_id)
    );
  `);

  const category = db.prepare(`
    INSERT INTO feature_categories (name) VALUES (?)
    ON CONFLICT (name) DO UPDATE SET name = name RETURNING id
  `);
  const insertFeature = db.prepare('INSERT INTO features (category_id, label, info) VALUES (?, ?, ?)');
  const idByKey = {};

  for (const need of db.prepare('SELECT * FROM needs ORDER BY rowid').all()) {
    const { id: categoryId } = category.get(need.category);
    for (const key of JSON.parse(need.features)) {
      if (idByKey[key] || !LABELS[key]) continue;
      idByKey[key] = Number(insertFeature.run(categoryId, LABELS[key], need.info).lastInsertRowid);
    }
  }
  // Features no need mentioned
  const missing = Object.keys(LABELS).filter((key) => !idByKey[key]);
  if (missing.length) {
    const { id: categoryId } = category.get('overig');
    for (const key of missing) idByKey[key] = Number(insertFeature.run(categoryId, LABELS[key], '').lastInsertRowid);
  }

  const link = db.prepare('INSERT OR IGNORE INTO buggy_features (buggy_id, feature_id) VALUES (?, ?)');
  for (const { id, features } of db.prepare('SELECT id, features FROM buggies').all()) {
    for (const key of JSON.parse(features)) if (idByKey[key]) link.run(id, idByKey[key]);
  }

  db.exec(`
    ALTER TABLE buggies DROP COLUMN features;
    DROP TABLE needs;
  `);
}
