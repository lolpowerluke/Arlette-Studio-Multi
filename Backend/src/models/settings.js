import db from '../config/db.js';
import { SETTING_DEFAULTS } from '../constants/settings.js';

export function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? JSON.parse(row.value) : undefined;
}

export function setSetting(key, value) {
  db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, JSON.stringify(value));
  return value;
}

// The settings as stored ("Overzicht Website"), defaults filled in for keys never saved
export function readSettings() {
  return Object.fromEntries(
    Object.entries(SETTING_DEFAULTS).map(([key, fallback]) => [key, getSetting(key) ?? fallback]),
  );
}
