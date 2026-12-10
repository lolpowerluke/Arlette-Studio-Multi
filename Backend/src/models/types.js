import db from '../config/db.js';
import { DEFAULT_CHECKLISTS, capitalize } from '../constants/buggy.js';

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

// New type: own name as subtitle, plooibuggy parts (from the plooibuggy row if it exists)
export async function createType(name, prefix) {
  const plooi = await db.get("SELECT checklist_parts FROM buggy_types WHERE name = 'plooibuggy' COLLATE NOCASE");
  const parts = plooi ? plooi.checklist_parts : JSON.stringify(DEFAULT_CHECKLISTS.plooibuggy.parts);
  const { id } = await db.run(
    'INSERT INTO buggy_types (name, prefix, checklist_subtitle, checklist_parts) VALUES (?, ?, ?, ?)',
    name, prefix, capitalize(name), parts,
  );
  return (await listTypes()).find((t) => t.id === id);
}

// Renaming also renames the type on every buggy
export const updateType = (id, name, prefix) => db.transaction(async () => {
  const old = await findType(id);
  await db.run('UPDATE buggy_types SET name = ?, prefix = ? WHERE id = ?', name, prefix, id);
  await db.run('UPDATE buggies SET type = ? WHERE type = ? COLLATE NOCASE', name, old.name);
  return (await listTypes()).find((t) => t.id === id);
});

export async function updateChecklist(id, subtitle, parts) {
  await db.run(
    'UPDATE buggy_types SET checklist_subtitle = ?, checklist_parts = ? WHERE id = ?',
    subtitle, JSON.stringify(parts), id,
  );
  return (await listTypes()).find((t) => t.id === id);
}

export function deleteType(id) {
  return db.run('DELETE FROM buggy_types WHERE id = ?', id);
}

function serializeType(row) {
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    buggyCount: Number(row.buggy_count),
    subtitle: row.checklist_subtitle,
    parts: JSON.parse(row.checklist_parts),
  };
}
