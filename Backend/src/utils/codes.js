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

const letters = (name) => name.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

// First 2 letters, accents stripped
export const typePrefix = (name) => letters(name).replace(/[0-9]/g, '').slice(0, 2);

// Always 3 chars: padded with X, digit suffix if taken
export function defaultShort(name, isTaken) {
  const base = letters(name).slice(0, 3).padEnd(3, 'X');
  if (!isTaken(base)) return base;
  for (let i = 1; ; i++) {
    const short = base.slice(0, 3 - String(i).length) + i;
    if (!isTaken(short)) return short;
  }
}

// e.g. PL + BUG + 001
export const buggyCode = (prefix, short, number) => `${prefix}${short}${String(number).padStart(3, '0')}`;
