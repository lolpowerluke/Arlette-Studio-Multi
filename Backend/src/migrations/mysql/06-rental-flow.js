import { backfill } from '../sqlite/18-rental-flow.js';

// Same as SQLite 18-rental-flow. The CHECK from 01-init has a generated name, so look it up first.
export async function up(db) {
  const checks = await db.all(`
    SELECT tc.CONSTRAINT_NAME AS name
    FROM information_schema.TABLE_CONSTRAINTS tc
    JOIN information_schema.CHECK_CONSTRAINTS cc
      ON cc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA AND cc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
    WHERE tc.TABLE_SCHEMA = DATABASE() AND tc.TABLE_NAME = 'buggies'
      AND tc.CONSTRAINT_TYPE = 'CHECK' AND cc.CHECK_CLAUSE LIKE '%in_reparatie%'
  `);
  for (const { name } of checks) await db.exec(`ALTER TABLE buggies DROP CONSTRAINT \`${name}\``);
  await db.exec(`
    ALTER TABLE buggies ADD CONSTRAINT buggies_status_check CHECK (status IN ('beschikbaar', 'gereserveerd',
      'uitgeleend', 'te_inspecteren', 'te_herstellen', 'in_reparatie', 'af_te_schrijven', 'afgeschreven'));
    ALTER TABLE buggies ADD COLUMN needs_repair TINYINT NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN needs_cleaning TINYINT NOT NULL DEFAULT 0;
    ALTER TABLE buggies ADD COLUMN scrapped_at VARCHAR(30);
    ALTER TABLE rentals ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'gereserveerd',
      ADD CONSTRAINT rentals_status_check
      CHECK (status IN ('gereserveerd', 'klaar', 'opgehaald', 'terug', 'afgerond', 'geannuleerd'));
    ALTER TABLE rentals ADD COLUMN returned_at VARCHAR(10)
  `);

  // The subqueries read the other table, which MySQL allows in an UPDATE
  const statements = [];
  backfill((sql, ...v) => statements.push([sql, v]));
  for (const [sql, v] of statements) await db.run(sql, ...v);
}
