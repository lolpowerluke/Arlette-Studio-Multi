import db from '../config/db.js';
import { serializeBuggy } from '../utils/serialize.js';
import { buggyCode } from '../utils/codes.js';
import { toCents } from '../utils/money.js';
import { SCRAPPED_RETENTION_DAYS } from '../constants/buggy.js';
import { removeImageFile } from '../middleware/upload.js';

const SELECT = 'SELECT * FROM buggies';

// Adds each buggy's feature ids, then serializes
async function withFeatures(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const links = await db.all(
    `SELECT buggy_id, feature_id FROM buggy_features WHERE buggy_id IN (${ids.map(() => '?').join(', ')})
     ORDER BY feature_id`,
    ...ids,
  );
  return rows.map((row) => serializeBuggy({
    ...row,
    features: JSON.stringify(links.filter((l) => l.buggy_id === row.id).map((l) => l.feature_id)),
  }));
}

export async function findBuggy(id) {
  const row = await db.get(`${SELECT} WHERE id = ?`, id);
  return row && (await withFeatures([row]))[0];
}

export async function listBuggies({ q, statuses, features, zone, isNew } = {}) {
  const where = [];
  const params = [];

  if (q) {
    // "#12" or "12" also matches buggy id 12
    const id = /^#?\d+$/.test(q) ? Number(q.replace('#', '')) : -1;
    where.push('(name LIKE ? OR brand LIKE ? OR model LIKE ? OR code LIKE ? OR intake_id LIKE ? OR id = ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, id);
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
  return withFeatures(await db.all(`${SELECT} ${clause} ORDER BY created_at DESC, id DESC`, ...params));
}

/** Buggies listed in `ids`, in id order. */
export async function findBuggies(ids) {
  if (!ids.length) return [];
  return withFeatures(await db.all(`${SELECT} WHERE id IN (${ids.map(() => '?').join(', ')}) ORDER BY id`, ...ids));
}

export async function existingIds(ids) {
  return (await findBuggies(ids)).map((b) => b.id);
}

// Numbers per brand are never reused; caller holds a transaction
async function nextCode(type, brand) {
  const { prefix } = await db.get('SELECT prefix FROM buggy_types WHERE name = ? COLLATE NOCASE', type);
  await db.run('UPDATE brands SET last_number = last_number + 1 WHERE name = ? COLLATE NOCASE', brand);
  const { short, last_number: n } = await db.get(
    'SELECT short, last_number FROM brands WHERE name = ? COLLATE NOCASE', brand,
  );
  return buggyCode(prefix, short, n);
}

export const createBuggy = (input) => db.transaction(async () => {
  const code = await nextCode(input.type, input.brand);
  const { id } = await db.run(`
    INSERT INTO buggies (code, intake_id, name, type, brand, model, color, seat_type, status, zone,
      max_weight_kg, max_rental_months, compatible_with, price_per_day, description, is_new)
    VALUES (@code, @intakeId, @name, @type, @brand, @model, @color, @seatType, @status, @zone,
      @maxWeightKg, @maxRentalMonths, @compatibleWith, @pricePerDay, @description, @isNew)
  `, { ...toRow(input), code });
  await setFeatures(id, input.features);
  await syncCompatible(id, input.compatibleWith);
  return findBuggy(id);
});

export const updateBuggy = (id, input) => db.transaction(async () => {
  await db.run(`
    UPDATE buggies SET intake_id = @intakeId, name = @name, type = @type, brand = @brand,
      model = @model, color = @color, seat_type = @seatType, status = @status, zone = @zone,
      max_weight_kg = @maxWeightKg, max_rental_months = @maxRentalMonths,
      compatible_with = @compatibleWith, price_per_day = @pricePerDay, description = @description,
      is_new = @isNew
    WHERE id = @id
  `, { ...toRow(input), id });
  await setFeatures(id, input.features);
  await syncCompatible(id, input.compatibleWith);
  return findBuggy(id);
});

async function setFeatures(id, featureIds) {
  await db.run('DELETE FROM buggy_features WHERE buggy_id = ?', id);
  for (const featureId of new Set(featureIds)) {
    await db.run('INSERT INTO buggy_features (buggy_id, feature_id) VALUES (?, ?)', id, featureId);
  }
}

// "Past met" is mutual: keep every other buggy's list in step with this one's.
async function syncCompatible(id, ids) {
  const wanted = new Set(ids);
  for (const other of await db.all('SELECT id, compatible_with FROM buggies WHERE id != ?', id)) {
    const list = JSON.parse(other.compatible_with).filter((x) => x !== id);
    if (wanted.has(other.id)) list.push(id);
    const next = JSON.stringify(list.sort((a, b) => a - b));
    if (next !== other.compatible_with) await db.run('UPDATE buggies SET compatible_with = ? WHERE id = ?', next, other.id);
  }
}

export function setBuggyStatus(id, status) {
  return db.run('UPDATE buggies SET status = ? WHERE id = ?', status, id);
}

const STATE_COLUMNS = { status: 'status', needsRepair: 'needs_repair', needsCleaning: 'needs_cleaning', scrappedAt: 'scrapped_at' };

/** Updates the werkplaats fields that are given: status, needsRepair, needsCleaning, scrappedAt. */
export function setBuggyState(id, state) {
  const keys = Object.keys(STATE_COLUMNS).filter((k) => state[k] !== undefined);
  const value = (k) => (typeof state[k] === 'boolean' ? Number(state[k]) : state[k]);
  return db.run(
    `UPDATE buggies SET ${keys.map((k) => `${STATE_COLUMNS[k]} = ?`).join(', ')} WHERE id = ?`,
    ...keys.map(value), id,
  );
}

/** Deletes buggies scrapped more than SCRAPPED_RETENTION_DAYS ago, with their images. Returns how many. */
export async function purgeScrappedBuggies(now = new Date()) {
  const cutoff = new Date(now.getTime() - SCRAPPED_RETENTION_DAYS * 86_400_000).toISOString();
  const rows = await db.all("SELECT id FROM buggies WHERE status = 'afgeschreven' AND scrapped_at < ?", cutoff);
  for (const { id } of rows) {
    const buggy = await findBuggy(id);
    await deleteBuggy(id);
    buggy.images.forEach(removeImageFile);
  }
  return rows.length;
}

export async function setBuggyImages(id, images) {
  await db.run('UPDATE buggies SET images = ? WHERE id = ?', JSON.stringify(images), id);
  return findBuggy(id);
}

export const deleteBuggy = (id) => db.transaction(async () => {
  await syncCompatible(id, []);
  await db.run('DELETE FROM buggies WHERE id = ?', id);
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
    pricePerDay: toCents(input.pricePerDay),
    description: (input.description ?? '').trim(),
    isNew: input.isNew ? 1 : 0,
  };
}
