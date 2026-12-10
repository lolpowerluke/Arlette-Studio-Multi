import db from '../config/db.js';

export async function listTypes() {
  const rows = await db.all(`
    SELECT t.*, (SELECT COUNT(*) FROM buggies WHERE buggies.type = t.name COLLATE NOCASE) AS buggy_count
    FROM buggy_types t ORDER BY name COLLATE NOCASE
  `);
  return rows.map(serializeType);
}

export function findType(id) {
  return db.get('SELECT id, name, prefix FROM buggy_types WHERE id = ?', id);
}

/** The type with this name (case-insensitive), or undefined. */
export function findTypeByName(name) {
  return db.get('SELECT id, name, prefix FROM buggy_types WHERE name = ? COLLATE NOCASE', name.trim());
}

export async function prefixTaken(prefix, exceptId) {
  return Boolean(await db.get('SELECT 1 FROM buggy_types WHERE prefix = ? AND id != ?', prefix, exceptId ?? 0));
}

export async function typeInUse(name) {
  return Boolean(await db.get('SELECT 1 FROM buggies WHERE type = ? COLLATE NOCASE', name));
}

export async function createType(name, prefix) {
  const { id } = await db.run('INSERT INTO buggy_types (name, prefix) VALUES (?, ?)', name, prefix);
  return (await listTypes()).find((t) => t.id === id);
}

// Renaming also renames the type on every buggy
export const updateType = (id, name, prefix) => db.transaction(async () => {
  const old = await findType(id);
  await db.run('UPDATE buggy_types SET name = ?, prefix = ? WHERE id = ?', name, prefix, id);
  await db.run('UPDATE buggies SET type = ? WHERE type = ? COLLATE NOCASE', name, old.name);
  return (await listTypes()).find((t) => t.id === id);
});

export function deleteType(id) {
  return db.run('DELETE FROM buggy_types WHERE id = ?', id);
}

function serializeType(row) {
  return { id: row.id, name: row.name, prefix: row.prefix, buggyCount: Number(row.buggy_count) };
}
