import db from '../config/db.js';
import { validate, isHexColor } from '../utils/validate.js';
import { getSetting, setSetting } from '../models/settings.js';
import { BUGGY_STATUSES } from '../constants/buggy.js';

const THEME_KEYS = [
  'background1',
  'background2',
  'textOnBackground1',
  'textOnBackground2',
  'textOnButton',
  'accent1',
  'accent2',
];

export function dashboard(req, res) {
  // "Used" = has logged in or made a rental
  const volunteers = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(EXISTS (SELECT 1 FROM sessions WHERE user_id = users.id)
        OR EXISTS (SELECT 1 FROM rentals WHERE volunteer_id = users.id)) AS used
    FROM users WHERE role = 'vrijwilliger'
  `).get();

  const buggies = Object.fromEntries(BUGGY_STATUSES.map((s) => [s, 0]));
  for (const { status, count } of db.prepare('SELECT status, COUNT(*) AS count FROM buggies GROUP BY status').all()) {
    buggies[status] = count;
  }

  res.json({ volunteers: { used: volunteers.used ?? 0, total: volunteers.total }, buggies });
}

const readSettings = () => ({
  bufferDays: getSetting('bufferDays') ?? 0,
  maxBufferDays: getSetting('maxBufferDays') ?? 0,
  maxRentalDays: getSetting('maxRentalDays') ?? 0,
  minimumPrice: getSetting('minimumPrice') ?? 0,
});

export function getSettings(req, res) {
  res.json(readSettings());
}

export function updateSettings(req, res) {
  validate(req.body, {
    bufferDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Buffer moet een geheel getal ≥ 0 zijn',
    maxBufferDays: (v, b) => !(Number.isInteger(v) && v >= b.bufferDays) && 'Maximum buffer moet ≥ minimum buffer zijn',
    maxRentalDays: (v) => !(Number.isInteger(v) && v >= 0) && 'Termijn moet een geheel getal ≥ 0 zijn',
    minimumPrice: (v) => !(typeof v === 'number' && Number.isFinite(v) && v >= 0) && 'Prijs moet een getal ≥ 0 zijn',
  });
  setSetting('bufferDays', req.body.bufferDays);
  setSetting('maxBufferDays', req.body.maxBufferDays);
  setSetting('maxRentalDays', req.body.maxRentalDays);
  setSetting('minimumPrice', Math.round(req.body.minimumPrice * 100) / 100);
  res.json(readSettings());
}

export function getTheme(req, res) {
  res.json(getSetting('theme') ?? {});
}

export function updateTheme(req, res) {
  validate(req.body, Object.fromEntries(
    THEME_KEYS.map((key) => [key, (v) => !isHexColor(v) && 'Kleur moet #RRGGBB zijn'])
  ));
  const theme = Object.fromEntries(THEME_KEYS.map((key) => [key, req.body[key].toUpperCase()]));
  res.json(setSetting('theme', theme));
}
