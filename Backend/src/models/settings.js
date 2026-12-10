import db from '../config/db.js';
import { SETTING_DEFAULTS } from '../constants/settings.js';
import { toEuros } from '../utils/money.js';

export async function getSetting(key) {
  const row = await db.get('SELECT value FROM settings WHERE `key` = ?', key);
  return row ? JSON.parse(row.value) : undefined;
}

const UPSERT = {
  sqlite: 'INSERT INTO settings (`key`, value) VALUES (?, ?) ON CONFLICT(`key`) DO UPDATE SET value = excluded.value',
  mysql: 'INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
};

export async function setSetting(key, value) {
  await db.run(UPSERT[db.engine], key, JSON.stringify(value));
  return value;
}

// The settings as stored ("Overzicht Website"), defaults filled in for keys never saved
export async function readSettings() {
  const out = {};
  for (const [key, fallback] of Object.entries(SETTING_DEFAULTS)) out[key] = (await getSetting(key)) ?? fallback;
  // Stored in cents, served in euros
  out.minimumPrice = toEuros(out.minimumPrice);
  return out;
}
