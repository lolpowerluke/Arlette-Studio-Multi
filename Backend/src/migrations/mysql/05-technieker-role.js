// Same as SQLite 17-technieker-role: allow 'technieker' in users.role.
// The CHECK from 01-init has a generated name, so look it up first.
export async function up(db) {
  const checks = await db.all(`
    SELECT tc.CONSTRAINT_NAME AS name
    FROM information_schema.TABLE_CONSTRAINTS tc
    JOIN information_schema.CHECK_CONSTRAINTS cc
      ON cc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA AND cc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
    WHERE tc.TABLE_SCHEMA = DATABASE() AND tc.TABLE_NAME = 'users'
      AND tc.CONSTRAINT_TYPE = 'CHECK' AND cc.CHECK_CLAUSE LIKE '%vrijwilliger%'
  `);
  for (const { name } of checks) await db.exec(`ALTER TABLE users DROP CONSTRAINT \`${name}\``);
  await db.exec(
    "ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'technieker', 'vrijwilliger'))",
  );
}
