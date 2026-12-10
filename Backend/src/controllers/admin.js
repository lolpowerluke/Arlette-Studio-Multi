import db from '../config/db.js';
import { validate, isHexColor } from '../utils/validate.js';
import { getSetting, readSettings, setSetting } from '../models/settings.js';
import { BUGGY_STATUSES } from '../constants/buggy.js';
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

export async function dashboard(req, res) {
  // "Used" = has logged in or made a rental
  const volunteers = await db.get(`
    SELECT
      COUNT(*) AS total,
      SUM(EXISTS (SELECT 1 FROM sessions WHERE user_id = users.id)
        OR EXISTS (SELECT 1 FROM rentals WHERE volunteer_id = users.id)) AS used
    FROM users WHERE role = 'vrijwilliger'
  `);

  const buggies = Object.fromEntries(BUGGY_STATUSES.map((s) => [s, 0]));
  for (const { status, count } of await db.all('SELECT status, COUNT(*) AS count FROM buggies GROUP BY status')) {
    buggies[status] = Number(count);
  }

  res.json({ volunteers: { used: Number(volunteers.used ?? 0), total: Number(volunteers.total) }, buggies });
}

export async function getSettings(req, res) {
  res.json(await readSettings());
}

export async function updateSettings(req, res) {
  await validate(req.body, {
    bufferDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Buffer moet een geheel getal ≥ 0 zijn',
    maxBufferDays: (v, b) => !(Number.isInteger(v) && v >= b.bufferDays) && 'Maximum buffer moet ≥ minimum buffer zijn',
    maxRentalDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Termijn moet een geheel getal ≥ 0 zijn',
    minimumPrice: (v) => !(typeof v === 'number' && Number.isFinite(v) && v >= 0) && 'Prijs moet een getal ≥ 0 zijn',
  });
  await setSetting('bufferDays', req.body.bufferDays);
  await setSetting('maxBufferDays', req.body.maxBufferDays);
  await setSetting('maxRentalDays', req.body.maxRentalDays);
  const minimumPrice = Math.round(req.body.minimumPrice * 100) / 100;
  await setSetting('minimumPrice', minimumPrice);
  // Raise buggies below the new minimum
  const cents = toCents(minimumPrice);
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
