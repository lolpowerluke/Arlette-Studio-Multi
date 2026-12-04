import db from '../config/db.js';

export function listCategories() {
  return db.prepare(`
    SELECT c.id, c.name, (SELECT COUNT(*) FROM features WHERE category_id = c.id) AS feature_count
    FROM feature_categories c ORDER BY c.id
  `).all().map((r) => ({ id: r.id, name: r.name, featureCount: r.feature_count }));
}

export const findCategory = (id) =>
  db.prepare('SELECT id, name FROM feature_categories WHERE id = ?').get(id);

export const findCategoryByName = (name) =>
  db.prepare('SELECT id, name FROM feature_categories WHERE name = ? COLLATE NOCASE').get(name.trim());

export function saveCategory(id, name) {
  if (id) db.prepare('UPDATE feature_categories SET name = ? WHERE id = ?').run(name, id);
  else id = Number(db.prepare('INSERT INTO feature_categories (name) VALUES (?)').run(name).lastInsertRowid);
  return listCategories().find((c) => c.id === id);
}

export const deleteCategory = (id) => db.prepare('DELETE FROM feature_categories WHERE id = ?').run(id);

const SELECT_FEATURE = `
  SELECT f.id, f.label, f.info, f.category_id, c.name AS category,
    (SELECT COUNT(*) FROM buggy_features WHERE feature_id = f.id) AS buggy_count
  FROM features f JOIN feature_categories c ON c.id = f.category_id
`;

const serializeFeature = (r) => r && ({
  id: r.id, label: r.label, info: r.info, categoryId: r.category_id, category: r.category, buggyCount: r.buggy_count,
});

export const listFeatures = () =>
  db.prepare(`${SELECT_FEATURE} ORDER BY f.category_id, f.id`).all().map(serializeFeature);

export const findFeature = (id) => serializeFeature(db.prepare(`${SELECT_FEATURE} WHERE f.id = ?`).get(id));

export function findFeatureByLabel(categoryId, label) {
  return db.prepare('SELECT id FROM features WHERE category_id = ? AND label = ? COLLATE NOCASE').get(categoryId, label);
}

export function saveFeature(id, { categoryId, label, info }) {
  const row = { id, categoryId, label, info };
  if (id) db.prepare('UPDATE features SET category_id = @categoryId, label = @label, info = @info WHERE id = @id').run(row);
  else id = Number(db.prepare('INSERT INTO features (category_id, label, info) VALUES (@categoryId, @label, @info)').run(row).lastInsertRowid);
  return findFeature(id);
}

// Also unlinks it from every buggy
export const deleteFeature = (id) => db.prepare('DELETE FROM features WHERE id = ?').run(id);

/** True when `v` is a list of existing feature ids. */
export function isFeatureIdList(v) {
  if (!(Array.isArray(v) && v.every(Number.isInteger))) return false;
  const ids = [...new Set(v)];
  if (!ids.length) return true;
  const { n } = db.prepare(`SELECT COUNT(*) AS n FROM features WHERE id IN (${ids.map(() => '?').join(', ')})`).get(...ids);
  return n === ids.length;
}
