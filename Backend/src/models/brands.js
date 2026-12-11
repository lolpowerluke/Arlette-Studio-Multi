import db from '../config/db.js';

export async function listBrands() {
  const rows = await db.all(`
    SELECT brands.id, brands.name, brands.short,
      (SELECT COUNT(*) FROM buggies WHERE buggies.brand_id = brands.id) AS buggy_count
    FROM brands ORDER BY name COLLATE NOCASE
  `);
  return rows.map(serializeBrand);
}

export async function findBrand(id) {
  const row = await db.get('SELECT * FROM brands WHERE id = ?', id);
  return row && { id: row.id, name: row.name, short: row.short };
}

/** The brand with this name (case-insensitive), or undefined when it is not in the list. */
export function findBrandByName(name) {
  return db.get('SELECT id, name FROM brands WHERE name = ? COLLATE NOCASE', name.trim());
}

export async function brandInUse(id) {
  return Boolean(await db.get('SELECT 1 FROM buggies WHERE brand_id = ?', id));
}

/** Shorts of every brand except `exceptId`. */
export async function takenShorts(exceptId) {
  const rows = await db.all('SELECT short FROM brands WHERE id != ?', exceptId ?? 0);
  return new Set(rows.map((r) => r.short));
}

export async function createBrand(name, short) {
  const { id } = await db.run('INSERT INTO brands (name, short) VALUES (?, ?)', name, short);
  return (await listBrands()).find((b) => b.id === id);
}

// Buggies link by id, so they follow a rename
export async function updateBrand(id, name, short) {
  await db.run('UPDATE brands SET name = ?, short = ? WHERE id = ?', name, short, id);
  return (await listBrands()).find((b) => b.id === id);
}

export function deleteBrand(id) {
  return db.run('DELETE FROM brands WHERE id = ?', id);
}

function serializeBrand(row) {
  return { id: row.id, name: row.name, short: row.short, buggyCount: Number(row.buggy_count) };
}
