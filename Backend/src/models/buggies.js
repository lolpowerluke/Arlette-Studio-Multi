import db from '../config/db.js';
import { serializeBuggy } from '../utils/serialize.js';
import { uniqueCode } from '../utils/codes.js';

export function findBuggy(id) {
  const row = db.prepare('SELECT * FROM buggies WHERE id = ?').get(id);
  return row && serializeBuggy(row);
}

export function listBuggies({ q, statuses, features, zone, isNew } = {}) {
  const where = [];
  const params = [];

  if (q) {
    where.push('(name LIKE ? OR brand LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (statuses?.length) {
    where.push(`status IN (${statuses.map(() => '?').join(', ')})`);
    params.push(...statuses);
  }
  if (zone) {
    where.push('zone = ?');
    params.push(zone);
  }
  if (isNew !== undefined) {
    where.push('is_new = ?');
    params.push(isNew ? 1 : 0);
  }
  for (const feature of features ?? []) {
    where.push('EXISTS (SELECT 1 FROM json_each(features) WHERE value = ?)');
    params.push(feature);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return db.prepare(`SELECT * FROM buggies ${clause} ORDER BY created_at DESC, id DESC`)
    .all(...params)
    .map(serializeBuggy);
}

export function createBuggy(input) {
  const code = uniqueCode(db, 'buggies', 'code', 10);
  const { lastInsertRowid } = db.prepare(`
    INSERT INTO buggies (code, name, brand, status, zone, max_weight_kg, max_rental_months, features, is_new)
    VALUES (@code, @name, @brand, @status, @zone, @maxWeightKg, @maxRentalMonths, @features, @isNew)
  `).run({ ...toRow(input), code });
  return findBuggy(lastInsertRowid);
}

export function updateBuggy(id, input) {
  db.prepare(`
    UPDATE buggies SET name = @name, brand = @brand, status = @status, zone = @zone,
      max_weight_kg = @maxWeightKg, max_rental_months = @maxRentalMonths,
      features = @features, is_new = @isNew
    WHERE id = @id
  `).run({ ...toRow(input), id });
  return findBuggy(id);
}

export function setBuggyStatus(id, status) {
  db.prepare('UPDATE buggies SET status = ? WHERE id = ?').run(status, id);
}

export function setBuggyImages(id, images) {
  db.prepare('UPDATE buggies SET images = ? WHERE id = ?').run(JSON.stringify(images), id);
  return findBuggy(id);
}

export function deleteBuggy(id) {
  db.prepare('DELETE FROM buggies WHERE id = ?').run(id);
}

function toRow(input) {
  return {
    name: input.name.trim(),
    brand: input.brand.trim(),
    status: input.status,
    zone: input.zone.trim(),
    maxWeightKg: input.maxWeightKg,
    maxRentalMonths: input.maxRentalMonths,
    features: JSON.stringify([...new Set(input.features)]),
    isNew: input.isNew ? 1 : 0,
  };
}
