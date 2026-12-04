import db from '../config/db.js';

export function listBrands() {
  return db.prepare(`
    SELECT brands.id, brands.name, brands.short,
      (SELECT COUNT(*) FROM buggies WHERE buggies.brand = brands.name COLLATE NOCASE) AS buggy_count
    FROM brands ORDER BY name COLLATE NOCASE
  `).all().map(serializeBrand);
}

export function findBrand(id) {
  const row = db.prepare('SELECT * FROM brands WHERE id = ?').get(id);
  return row && { id: row.id, name: row.name, short: row.short };
}

/** The brand with this name (case-insensitive), or undefined when it is not in the list. */
export function findBrandByName(name) {
  return db.prepare('SELECT id, name FROM brands WHERE name = ? COLLATE NOCASE').get(name.trim());
}

export function brandInUse(name) {
  return Boolean(db.prepare('SELECT 1 FROM buggies WHERE brand = ? COLLATE NOCASE').get(name));
}

export function shortTaken(short, exceptId) {
  return Boolean(db.prepare('SELECT 1 FROM brands WHERE short = ? AND id IS NOT ?').get(short, exceptId ?? null));
}

export function createBrand(name, short) {
  const { lastInsertRowid } = db.prepare('INSERT INTO brands (name, short) VALUES (?, ?)').run(name, short);
  return listBrands().find((b) => b.id === lastInsertRowid);
}

// Renaming also renames the brand on every buggy that uses it
export const updateBrand = db.transaction((id, name, short) => {
  const old = findBrand(id);
  db.prepare('UPDATE brands SET name = ?, short = ? WHERE id = ?').run(name, short, id);
  db.prepare('UPDATE buggies SET brand = ? WHERE brand = ? COLLATE NOCASE').run(name, old.name);
  return listBrands().find((b) => b.id === id);
});

export function deleteBrand(id) {
  db.prepare('DELETE FROM brands WHERE id = ?').run(id);
}

function serializeBrand(row) {
  return { id: row.id, name: row.name, short: row.short, buggyCount: row.buggy_count };
}
