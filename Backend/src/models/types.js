import db from '../config/db.js';

export function listTypes() {
  return db.prepare(`
    SELECT t.*, (SELECT COUNT(*) FROM buggies WHERE buggies.type = t.name COLLATE NOCASE) AS buggy_count
    FROM buggy_types t ORDER BY name COLLATE NOCASE
  `).all().map(serializeType);
}

export function findType(id) {
  return db.prepare('SELECT id, name, prefix FROM buggy_types WHERE id = ?').get(id);
}

/** The type with this name (case-insensitive), or undefined. */
export function findTypeByName(name) {
  return db.prepare('SELECT id, name, prefix FROM buggy_types WHERE name = ? COLLATE NOCASE').get(name.trim());
}

export function prefixTaken(prefix, exceptId) {
  return Boolean(db.prepare('SELECT 1 FROM buggy_types WHERE prefix = ? AND id IS NOT ?').get(prefix, exceptId ?? null));
}

export function typeInUse(name) {
  return Boolean(db.prepare('SELECT 1 FROM buggies WHERE type = ? COLLATE NOCASE').get(name));
}

export function createType(name, prefix) {
  const { lastInsertRowid } = db.prepare('INSERT INTO buggy_types (name, prefix) VALUES (?, ?)').run(name, prefix);
  return listTypes().find((t) => t.id === lastInsertRowid);
}

// Renaming also renames the type on every buggy
export const updateType = db.transaction((id, name, prefix) => {
  const old = findType(id);
  db.prepare('UPDATE buggy_types SET name = ?, prefix = ? WHERE id = ?').run(name, prefix, id);
  db.prepare('UPDATE buggies SET type = ? WHERE type = ? COLLATE NOCASE').run(name, old.name);
  return listTypes().find((t) => t.id === id);
});

export function deleteType(id) {
  db.prepare('DELETE FROM buggy_types WHERE id = ?').run(id);
}

function serializeType(row) {
  return { id: row.id, name: row.name, prefix: row.prefix, buggyCount: row.buggy_count };
}
