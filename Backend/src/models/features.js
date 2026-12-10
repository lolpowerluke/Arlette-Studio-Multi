import db from '../config/db.js';

export async function listCategories() {
  const rows = await db.all(`
    SELECT c.id, c.name, (SELECT COUNT(*) FROM features WHERE category_id = c.id) AS feature_count
    FROM feature_categories c ORDER BY c.id
  `);
  return rows.map((r) => ({ id: r.id, name: r.name, featureCount: Number(r.feature_count) }));
}

export const findCategory = (id) =>
  db.get('SELECT id, name FROM feature_categories WHERE id = ?', id);

export const findCategoryByName = (name) =>
  db.get('SELECT id, name FROM feature_categories WHERE name = ? COLLATE NOCASE', name.trim());

export async function saveCategory(id, name) {
  if (id) await db.run('UPDATE feature_categories SET name = ? WHERE id = ?', name, id);
  else ({ id } = await db.run('INSERT INTO feature_categories (name) VALUES (?)', name));
  return (await listCategories()).find((c) => c.id === id);
}

export const deleteCategory = (id) => db.run('DELETE FROM feature_categories WHERE id = ?', id);

const SELECT_FEATURE = `
  SELECT f.id, f.label, f.info, f.category_id, c.name AS category,
    (SELECT COUNT(*) FROM buggy_features WHERE feature_id = f.id) AS buggy_count
  FROM features f JOIN feature_categories c ON c.id = f.category_id
`;

const serializeFeature = (r) => r && ({
  id: r.id, label: r.label, info: r.info, categoryId: r.category_id, category: r.category,
  buggyCount: Number(r.buggy_count),
});

export const listFeatures = async () =>
  (await db.all(`${SELECT_FEATURE} ORDER BY f.category_id, f.id`)).map(serializeFeature);

export const findFeature = async (id) => serializeFeature(await db.get(`${SELECT_FEATURE} WHERE f.id = ?`, id));

export function findFeatureByLabel(categoryId, label) {
  return db.get('SELECT id FROM features WHERE category_id = ? AND label = ? COLLATE NOCASE', categoryId, label);
}

export async function saveFeature(id, { categoryId, label, info }) {
  const row = { id, categoryId, label, info };
  if (id) await db.run('UPDATE features SET category_id = @categoryId, label = @label, info = @info WHERE id = @id', row);
  else ({ id } = await db.run('INSERT INTO features (category_id, label, info) VALUES (@categoryId, @label, @info)', row));
  return findFeature(id);
}

// Also unlinks it from every buggy
export const deleteFeature = (id) => db.run('DELETE FROM features WHERE id = ?', id);

/** True when `v` is a list of existing feature ids. */
export async function isFeatureIdList(v) {
  if (!(Array.isArray(v) && v.every(Number.isInteger))) return false;
  const ids = [...new Set(v)];
  if (!ids.length) return true;
  const { n } = await db.get(`SELECT COUNT(*) AS n FROM features WHERE id IN (${ids.map(() => '?').join(', ')})`, ...ids);
  return Number(n) === ids.length;
}
