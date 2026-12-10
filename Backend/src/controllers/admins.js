import bcrypt from 'bcrypt';
import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isEmail } from '../utils/validate.js';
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
    email: (v) => !isEmail(v?.trim?.()) && 'Geldig e-mailadres is verplicht',
    password: checkPassword,
  });
  const { firstName, lastName, password } = req.body;
  const email = req.body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  // Check after hashing to avoid a race
  if (await db.get('SELECT id FROM users WHERE email = ?', email)) {
    throw new ApiError('CONFLICT', 'Dit e-mailadres is al in gebruik');
  }
  const { id } = await db.run(`
    INSERT INTO users (role, first_name, last_name, email, password_hash) VALUES ('admin', ?, ?, ?, ?)
  `, firstName.trim(), lastName.trim(), email, passwordHash);
  res.status(201).json(serializeUser(await db.get('SELECT * FROM users WHERE id = ?', id)));
}
