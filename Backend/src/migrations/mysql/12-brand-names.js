// Same as SQLite 24-brand-names: the default brands get their official spelling.
// Skipped per brand when an admin already added the new name.
import { BRAND_RENAMES } from '../../constants/buggy.js';

export async function up(db) {
  for (const [from, to] of BRAND_RENAMES) {
    await db.run(
      'UPDATE brands SET name = ? WHERE name = ? AND NOT EXISTS (SELECT 1 FROM (SELECT name FROM brands WHERE name = ?) b)',
      to, from, to,
    );
  }
}
