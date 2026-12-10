import db from '../config/db.js';
import { validate, isHexColor, isEmail } from '../utils/validate.js';
import { getSetting, readSettings, setSetting } from '../models/settings.js';
import { BUGGY_STATUSES } from '../constants/buggy.js';
import { ROLES } from '../constants/roles.js';
import { toCents, toEuros } from '../utils/money.js';

const THEME_KEYS = [
  'background1',
  'background2',
  'textOnBackground1',
  'textOnBackground2',
  'textOnButton',
  'accent1',
  'accent2',
];

// Buggy counts per status for all staff; account counts only for admins
export async function dashboard(req, res) {
  const buggies = Object.fromEntries(BUGGY_STATUSES.map((s) => [s, 0]));
  for (const { status, count } of await db.all('SELECT status, COUNT(*) AS count FROM buggies GROUP BY status')) {
    buggies[status] = Number(count);
  }

  if (req.user.role !== 'admin') return res.json({ buggies });

  const accounts = Object.fromEntries(ROLES.map((r) => [r, 0]));
  for (const { role, count } of await db.all('SELECT role, COUNT(*) AS count FROM users GROUP BY role')) {
    accounts[role] = Number(count);
  }
  res.json({ buggies, accounts });
}

export async function getSettings(req, res) {
  const settings = await readSettings();
  // Prices are not for techniekers, the mail address only for the admin page
  if (req.user.role === 'technieker') delete settings.minimumPrice;
  if (req.user.role !== 'admin') delete settings.arletteEmail;
  res.json(settings);
}

export async function updateSettings(req, res) {
  await validate(req.body, {
    bufferDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Buffer moet een geheel getal ≥ 0 zijn',
    maxBufferDays: (v, b) => !(Number.isInteger(v) && v >= b.bufferDays) && 'Maximum buffer moet ≥ minimum buffer zijn',
    maxRentalDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Termijn moet een geheel getal ≥ 0 zijn',
    minimumPrice: (v) => !(typeof v === 'number' && Number.isFinite(v) && v >= 0) && 'Prijs moet een getal ≥ 0 zijn',
    arletteEmail: (v) => v !== undefined && !(v === '' || isEmail(v?.trim?.())) && 'Ongeldig e-mailadres',
  });
  await setSetting('bufferDays', req.body.bufferDays);
  await setSetting('maxBufferDays', req.body.maxBufferDays);
  await setSetting('maxRentalDays', req.body.maxRentalDays);
  if (req.body.arletteEmail !== undefined) await setSetting('arletteEmail', req.body.arletteEmail.trim());
  const cents = toCents(req.body.minimumPrice);
  await setSetting('minimumPrice', cents);
  // Raise buggies below the new minimum
  await db.run('UPDATE buggies SET price_per_day = ? WHERE price_per_day < ?', cents, cents);
  res.json(await readSettings());
}

// Buggies priced below a candidate minimum price
export async function belowMinimumPrice(req, res) {
  const price = Number(req.query.price);
  await validate({ price }, {
    price: (v) => !(Number.isFinite(v) && v >= 0) && 'Prijs moet een getal ≥ 0 zijn',
  });
  const rows = await db.all(
    'SELECT id, code, name, price_per_day FROM buggies WHERE price_per_day < ? ORDER BY name',
    toCents(price),
  );
  res.json(rows.map((r) => ({ id: r.id, code: r.code, name: r.name, pricePerDay: toEuros(r.price_per_day) })));
}

export async function getTheme(req, res) {
  res.json((await getSetting('theme')) ?? {});
}

export async function updateTheme(req, res) {
  await validate(req.body, Object.fromEntries(
    THEME_KEYS.map((key) => [key, (v) => !isHexColor(v) && 'Kleur moet #RRGGBB zijn'])
  ));
  const theme = Object.fromEntries(THEME_KEYS.map((key) => [key, req.body[key].toUpperCase()]));
  res.json(await setSetting('theme', theme));
}
