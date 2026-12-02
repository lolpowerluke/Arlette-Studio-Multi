import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { serializeVolunteer } from '../utils/serialize.js';
import { uniqueCode } from '../utils/codes.js';

const find = (id) =>
  db.prepare("SELECT * FROM users WHERE id = ? AND role = 'vrijwilliger'").get(id);

function findOrFail(id) {
  const row = find(Number(id));
  if (!row) throw ApiError.notFound('Vrijwilliger niet gevonden');
  return row;
}

function validateInput(body) {
  validate(body, {
    firstName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    lastName: (v) => !isNonEmptyString(v) && 'Achternaam is verplicht',
    code: (v) => v !== undefined && !(typeof v === 'string' && /^\d{6}$/.test(v)) && 'Code moet 6 cijfers zijn',
  });
}

function assertCodeFree(code, exceptId) {
  const taken = db.prepare('SELECT id FROM users WHERE code = ? AND id != ?').get(code, exceptId ?? 0);
  if (taken) throw new ApiError('CONFLICT', 'Deze code is al in gebruik');
}

export function list(req, res) {
  const rows = db.prepare("SELECT * FROM users WHERE role = 'vrijwilliger' ORDER BY first_name, last_name").all();
  res.json(rows.map(serializeVolunteer));
}

export function create(req, res) {
  validateInput(req.body);
  const { firstName, lastName } = req.body;
  const code = req.body.code ?? uniqueCode(db, 'users', 'code', 6);
  assertCodeFree(code);

  const { lastInsertRowid } = db.prepare(`
    INSERT INTO users (role, first_name, last_name, code) VALUES ('vrijwilliger', ?, ?, ?)
  `).run(firstName.trim(), lastName.trim(), code);
  res.status(201).json(serializeVolunteer(find(lastInsertRowid)));
}

export function update(req, res) {
  const current = findOrFail(req.params.id);
  validateInput(req.body);
  const code = req.body.code ?? current.code;
  assertCodeFree(code, current.id);

  db.prepare('UPDATE users SET first_name = ?, last_name = ?, code = ? WHERE id = ?')
    .run(req.body.firstName.trim(), req.body.lastName.trim(), code, current.id);
  res.json(serializeVolunteer(find(current.id)));
}

// Sessions are removed by ON DELETE CASCADE
export function remove(req, res) {
  const { id } = findOrFail(req.params.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.status(204).end();
}
