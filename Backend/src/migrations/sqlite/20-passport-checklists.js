import { defaultChecklist } from '../../constants/buggy.js';

// Passport checklist per buggy type, editable by admins (was hardcoded in the frontend)
export function up(db) {
  db.exec(`
    ALTER TABLE buggy_types ADD COLUMN checklist_subtitle TEXT NOT NULL DEFAULT '';
    ALTER TABLE buggy_types ADD COLUMN checklist_parts TEXT NOT NULL DEFAULT '[]';
  `);
  const set = db.prepare('UPDATE buggy_types SET checklist_subtitle = ?, checklist_parts = ? WHERE id = ?');
  for (const { id, name } of db.prepare('SELECT id, name FROM buggy_types').all()) {
    const { subtitle, parts } = defaultChecklist(name);
    set.run(subtitle, JSON.stringify(parts), id);
  }
}
