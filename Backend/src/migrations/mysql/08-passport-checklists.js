import { defaultChecklist } from '../../constants/buggy.js';

// Same as SQLite 20-passport-checklists.
export async function up(db) {
  await db.exec(`
    ALTER TABLE buggy_types
      ADD COLUMN checklist_subtitle VARCHAR(255) NOT NULL DEFAULT '',
      ADD COLUMN checklist_parts TEXT NOT NULL DEFAULT ('[]')
  `);
  for (const { id, name } of await db.all('SELECT id, name FROM buggy_types')) {
    const { subtitle, parts } = defaultChecklist(name);
    await db.run(
      'UPDATE buggy_types SET checklist_subtitle = ?, checklist_parts = ? WHERE id = ?',
      subtitle, JSON.stringify(parts), id,
    );
  }
}
