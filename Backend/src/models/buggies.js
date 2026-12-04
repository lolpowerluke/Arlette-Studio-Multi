import db from '../config/db.js';
import { serializeBuggy } from '../utils/serialize.js';
import { buggyCode } from '../utils/codes.js';

// Feature ids as a JSON array column
const SELECT = `
  SELECT buggies.*, (
    SELECT json_group_array(feature_id) FROM (
      SELECT feature_id FROM buggy_features WHERE buggy_id = buggies.id ORDER BY feature_id
    )
  ) AS features
  FROM buggies
`;

export function findBuggy(id) {
  const row = db.prepare(`${SELECT} WHERE id = ?`).get(id);
  return row && serializeBuggy(row);
}

export function listBuggies({ q, statuses, features, zone, isNew } = {}) {
  const where = [];
  const params = [];

  if (q) {
    where.push('(name LIKE ? OR brand LIKE ? OR model LIKE ? OR code LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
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
    where.push('EXISTS (SELECT 1 FROM buggy_features WHERE buggy_id = buggies.id AND feature_id = ?)');
    params.push(feature);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return db.prepare(`${SELECT} ${clause} ORDER BY created_at DESC, id DESC`)
    .all(...params)
    .map(serializeBuggy);
}

/** Buggies listed in `ids`, in id order. */
export function findBuggies(ids) {
  if (!ids.length) return [];
  return db.prepare(`${SELECT} WHERE id IN (${ids.map(() => '?').join(', ')}) ORDER BY id`)
    .all(...ids)
    .map(serializeBuggy);
}

export function existingIds(ids) {
  return findBuggies(ids).map((b) => b.id);
}

// Numbers per brand are never reused
function nextCode(type, brand) {
  const { prefix } = db.prepare('SELECT prefix FROM buggy_types WHERE name = ? COLLATE NOCASE').get(type);
  const { short, last_number: n } = db.prepare(`
    UPDATE brands SET last_number = last_number + 1 WHERE name = ? COLLATE NOCASE RETURNING short, last_number
  `).get(brand);
  return buggyCode(prefix, short, n);
}

export const createBuggy = db.transaction((input) => {
  const code = nextCode(input.type, input.brand);
  const { lastInsertRowid } = db.prepare(`
    INSERT INTO buggies (code, intake_id, name, type, brand, model, color, seat_type, status, zone,
      max_weight_kg, max_rental_months, compatible_with, price_per_day, description, is_new)
    VALUES (@code, @intakeId, @name, @type, @brand, @model, @color, @seatType, @status, @zone,
      @maxWeightKg, @maxRentalMonths, @compatibleWith, @pricePerDay, @description, @isNew)
  `).run({ ...toRow(input), code });
  const id = Number(lastInsertRowid);
  setFeatures(id, input.features);
  syncCompatible(id, input.compatibleWith);
  return findBuggy(id);
});

export const updateBuggy = db.transaction((id, input) => {
  db.prepare(`
    UPDATE buggies SET intake_id = @intakeId, name = @name, type = @type, brand = @brand,
      model = @model, color = @color, seat_type = @seatType, status = @status, zone = @zone,
      max_weight_kg = @maxWeightKg, max_rental_months = @maxRentalMonths,
      compatible_with = @compatibleWith, price_per_day = @pricePerDay, description = @description,
      is_new = @isNew
    WHERE id = @id
  `).run({ ...toRow(input), id });
  setFeatures(id, input.features);
  syncCompatible(id, input.compatibleWith);
  return findBuggy(id);
});

function setFeatures(id, featureIds) {
  db.prepare('DELETE FROM buggy_features WHERE buggy_id = ?').run(id);
  const link = db.prepare('INSERT OR IGNORE INTO buggy_features (buggy_id, feature_id) VALUES (?, ?)');
  for (const featureId of featureIds) link.run(id, featureId);
}

// "Past met" is mutual: keep every other buggy's list in step with this one's.
function syncCompatible(id, ids) {
  const wanted = new Set(ids);
  const setList = db.prepare('UPDATE buggies SET compatible_with = ? WHERE id = ?');
  for (const other of db.prepare('SELECT id, compatible_with FROM buggies WHERE id != ?').all(id)) {
    const list = JSON.parse(other.compatible_with).filter((x) => x !== id);
    if (wanted.has(other.id)) list.push(id);
    const next = JSON.stringify(list.sort((a, b) => a - b));
    if (next !== other.compatible_with) setList.run(next, other.id);
  }
}

export function setBuggyStatus(id, status) {
  db.prepare('UPDATE buggies SET status = ? WHERE id = ?').run(status, id);
}

export function setBuggyImages(id, images) {
  db.prepare('UPDATE buggies SET images = ? WHERE id = ?').run(JSON.stringify(images), id);
  return findBuggy(id);
}

export const deleteBuggy = db.transaction((id) => {
  syncCompatible(id, []);
  db.prepare('DELETE FROM buggies WHERE id = ?').run(id);
});

function toRow(input) {
  return {
    intakeId: (input.intakeId ?? '').trim(),
    name: input.name.trim(),
    type: input.type,
    brand: input.brand.trim(),
    model: (input.model ?? '').trim(),
    color: input.color ?? null,
    seatType: input.seatType ?? null,
    status: input.status,
    zone: input.zone.trim(),
    maxWeightKg: input.maxWeightKg,
    maxRentalMonths: input.maxRentalMonths,
    compatibleWith: JSON.stringify([...new Set(input.compatibleWith)].sort((a, b) => a - b)),
    pricePerDay: Math.round(input.pricePerDay * 100) / 100,
    description: (input.description ?? '').trim(),
    isNew: input.isNew ? 1 : 0,
  };
}
