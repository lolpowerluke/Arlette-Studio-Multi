import db from '../config/db.js';

export async function listBrands() {
  const rows = await db.all(`
    SELECT brands.id, brands.name, brands.short,
      (SELECT COUNT(*) FROM buggies WHERE buggies.brand = brands.name COLLATE NOCASE) AS buggy_count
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

export async function brandInUse(name) {
  return Boolean(await db.get('SELECT 1 FROM buggies WHERE brand = ? COLLATE NOCASE', name));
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

// Renaming also renames the brand on every buggy that uses it
export const updateBrand = (id, name, short) => db.transaction(async () => {
  const old = await findBrand(id);
  await db.run('UPDATE brands SET name = ?, short = ? WHERE id = ?', name, short, id);
  await db.run('UPDATE buggies SET brand = ? WHERE brand = ? COLLATE NOCASE', name, old.name);
  return (await listBrands()).find((b) => b.id === id);
});

export function deleteBrand(id) {
  return db.run('DELETE FROM brands WHERE id = ?', id);
}

function serializeBrand(row) {
  return { id: row.id, name: row.name, short: row.short, buggyCount: Number(row.buggy_count) };
}
