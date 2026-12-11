// The default brands get their official spelling (constants/buggy.js DEFAULT_BRANDS).
// Skipped per brand when an admin already added the new name as another row.
// Names compare case-insensitively (COLLATE NOCASE), so "Mountain buggy" matches itself: check by id.
import { BRAND_RENAMES } from '../../constants/buggy.js';

export function up(db) {
  const find = db.prepare('SELECT id FROM brands WHERE name = ?');
  const rename = db.prepare('UPDATE brands SET name = ? WHERE id = ?');
  for (const [from, to] of BRAND_RENAMES) {
    const old = find.get(from);
    const taken = find.get(to);
    if (old && (!taken || taken.id === old.id)) rename.run(to, old.id);
  }
}
