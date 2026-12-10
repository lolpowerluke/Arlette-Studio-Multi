import { BRAND_SHORTS } from '../../constants/buggy.js';
import { defaultShort } from '../../utils/codes.js';

// Brand shorts must be exactly 3 chars
export function up(db) {
  const taken = (s) => db.prepare('SELECT 1 FROM brands WHERE short = ?').get(s);
  const setShort = db.prepare('UPDATE brands SET short = ? WHERE id = ?');
  const brands = db.prepare('SELECT id, name FROM brands WHERE length(short) != 3 ORDER BY id').all();
  for (const { id, name } of brands) {
    const preset = BRAND_SHORTS[name];
    setShort.run(preset && !taken(preset) ? preset : defaultShort(name, taken), id);
  }
}
