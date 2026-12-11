// Same as SQLite 24-brand-names: the default brands get their official spelling.
// Skipped per brand when an admin already added the new name as another row.
// MySQL compares case-insensitively, so "Mountain buggy" matches itself: check by id.
import { BRAND_RENAMES } from '../../constants/buggy.js';

export async function up(db) {
  for (const [from, to] of BRAND_RENAMES) {
    const old = await db.get('SELECT id FROM brands WHERE name = ?', from);
    const taken = await db.get('SELECT id FROM brands WHERE name = ?', to);
    if (old && (!taken || taken.id === old.id)) await db.run('UPDATE brands SET name = ? WHERE id = ?', to, old.id);
  }
}
