import crypto from 'node:crypto';

export function randomDigits(length) {
  let out = '';
  for (let i = 0; i < length; i++) out += crypto.randomInt(10);
  return out;
}

// Retries until the code is unused in table.column
export function uniqueCode(db, table, column, length) {
  const exists = db.prepare(`SELECT 1 FROM ${table} WHERE ${column} = ?`);
  let code;
  do code = randomDigits(length);
  while (exists.get(code));
  return code;
}
