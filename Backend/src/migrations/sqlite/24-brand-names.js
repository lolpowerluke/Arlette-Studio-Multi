// The default brands get their official spelling (constants/buggy.js DEFAULT_BRANDS).
// Skipped per brand when an admin already added the new name.
import { BRAND_RENAMES } from '../../constants/buggy.js';

export function up(db) {
  const rename = db.prepare('UPDATE brands SET name = ? WHERE name = ? AND NOT EXISTS (SELECT 1 FROM brands WHERE name = ?)');
  for (const [from, to] of BRAND_RENAMES) rename.run(to, from, to);
}
