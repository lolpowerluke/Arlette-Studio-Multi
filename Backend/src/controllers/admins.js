import bcrypt from 'bcrypt';
import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { serializeAdmin } from '../utils/serialize.js';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after this

function checkPassword(v) {
  if (!isNonEmptyString(v)) return 'Wachtwoord is verplicht';
  if (v.length < MIN_PASSWORD_LENGTH) return `Wachtwoord moet minstens ${MIN_PASSWORD_LENGTH} tekens zijn`;
  if (Buffer.byteLength(v) > MAX_PASSWORD_BYTES) return 'Wachtwoord is te lang';
}

export async function create(req, res) {
  validate(req.body, {
    firstName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    lastName: (v) => !isNonEmptyString(v) && 'Achternaam is verplicht',
    name: (v) => !isNonEmptyString(v) && 'Inlognaam is verplicht',
    password: checkPassword,
  });
  const { firstName, lastName, name, password } = req.body;
  const hash = await bcrypt.hash(password, 12);

  try {
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO users (role, first_name, last_name, name, password_hash) VALUES ('admin', ?, ?, ?, ?)
    `).run(firstName.trim(), lastName.trim(), name.trim(), hash);
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(lastInsertRowid);
    res.status(201).json(serializeAdmin(row));
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new ApiError('CONFLICT', 'Deze inlognaam is al in gebruik');
    throw err;
  }
}
