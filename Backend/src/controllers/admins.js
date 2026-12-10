import bcrypt from 'bcrypt';
import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { serializeUser } from '../utils/serialize.js';

function checkPassword(v) {
  if (typeof v !== 'string' || v.trim().length < 8) return 'Wachtwoord moet minstens 8 tekens zijn';
  // bcrypt ignores everything past 72 bytes
  if (Buffer.byteLength(v) > 72) return 'Wachtwoord is te lang';
}

export async function create(req, res) {
  await validate(req.body, {
    firstName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    lastName: (v) => !isNonEmptyString(v) && 'Achternaam is verplicht',
    name: (v) => !isNonEmptyString(v) && 'Gebruikersnaam is verplicht',
    password: checkPassword,
  });
  const { firstName, lastName, password } = req.body;
  const name = req.body.name.trim();
  const passwordHash = await bcrypt.hash(password, 12);

  // Check after hashing to avoid a race
  if (await db.get('SELECT id FROM users WHERE name = ?', name)) {
    throw new ApiError('CONFLICT', 'Deze gebruikersnaam is al in gebruik');
  }
  const { id } = await db.run(`
    INSERT INTO users (role, first_name, last_name, name, password_hash) VALUES ('admin', ?, ?, ?, ?)
  `, firstName.trim(), lastName.trim(), name, passwordHash);
  res.status(201).json(serializeUser(await db.get('SELECT * FROM users WHERE id = ?', id)));
}
