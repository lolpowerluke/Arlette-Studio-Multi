import { SETTING_DEFAULTS } from '../../constants/settings.js';

// Store the defaults for settings that were never saved (keeps existing values)
export function up(db) {
  const insert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const key of ['maxBufferDays', 'maxRentalDays']) {
    insert.run(key, JSON.stringify(SETTING_DEFAULTS[key]));
  }
}
