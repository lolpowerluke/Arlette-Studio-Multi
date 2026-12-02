import bcrypt from 'bcrypt';
import db from '../config/db.js';
import env from '../utils/env.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { serializeUser } from '../utils/serialize.js';
import { createSession, deleteSession, SESSION_DAYS } from '../models/sessions.js';
import { readSid } from '../middleware/auth.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.server.environment === 'production',
  path: '/',
};

const badCredentials = () => new ApiError('UNAUTHENTICATED', 'Ongeldige inloggegevens');

async function findUser(body) {
  if (body?.role === 'admin') {
    validate(body, {
      name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
      password: (v) => !isNonEmptyString(v) && 'Wachtwoord is verplicht',
    });
    const user = db.prepare("SELECT * FROM users WHERE role = 'admin' AND name = ?").get(body.name.trim());
    if (!user || !(await bcrypt.compare(body.password, user.password_hash))) throw badCredentials();
    return user;
  }

  if (body?.role === 'vrijwilliger') {
    validate(body, {
      code: (v) => !(typeof v === 'string' && /^\d{6}$/.test(v)) && 'Code moet 6 cijfers zijn',
    });
    const user = db.prepare("SELECT * FROM users WHERE role = 'vrijwilliger' AND code = ?").get(body.code);
    if (!user) throw badCredentials();
    return user;
  }

  throw ApiError.validation({ role: 'Rol moet admin of vrijwilliger zijn' });
}

export async function login(req, res) {
  const user = await findUser(req.body);
  const sid = createSession(user.id);
  res.cookie('sid', sid, { ...cookieOptions, maxAge: SESSION_DAYS * 86400000 });
  res.json(serializeUser(user));
}

export function logout(req, res) {
  const sid = readSid(req);
  if (sid) deleteSession(sid);
  res.clearCookie('sid', cookieOptions);
  res.status(204).end();
}

export function me(req, res) {
  res.json(serializeUser(req.user));
}
