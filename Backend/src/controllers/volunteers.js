import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { serializeVolunteer } from '../utils/serialize.js';
import { uniqueCode } from '../utils/codes.js';
import { imageUrl, removeImageFile } from '../middleware/upload.js';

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
    municipality: (v) => v !== undefined && typeof v !== 'string' && 'Gemeente moet tekst zijn',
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
  const { firstName, lastName, municipality = '' } = req.body;
  const code = req.body.code ?? uniqueCode(db, 'users', 'code', 6);
  assertCodeFree(code);

  const { lastInsertRowid } = db.prepare(`
    INSERT INTO users (role, first_name, last_name, code, municipality) VALUES ('vrijwilliger', ?, ?, ?, ?)
  `).run(firstName.trim(), lastName.trim(), code, municipality.trim());
  res.status(201).json(serializeVolunteer(find(lastInsertRowid)));
}

export function update(req, res) {
  const current = findOrFail(req.params.id);
  validateInput(req.body);
  const code = req.body.code ?? current.code;
  const municipality = req.body.municipality ?? current.municipality;
  assertCodeFree(code, current.id);

  db.prepare('UPDATE users SET first_name = ?, last_name = ?, code = ?, municipality = ? WHERE id = ?')
    .run(req.body.firstName.trim(), req.body.lastName.trim(), code, municipality.trim(), current.id);
  res.json(serializeVolunteer(find(current.id)));
}

// Sessions are removed by ON DELETE CASCADE
export function remove(req, res) {
  const { id, photo } = findOrFail(req.params.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  if (photo) removeImageFile(photo);
  res.status(204).end();
}

// Replaces the previous photo
export function setPhoto(req, res) {
  const current = find(Number(req.params.id));
  if (!current) {
    removeImageFile(req.file.filename);
    throw ApiError.notFound('Vrijwilliger niet gevonden');
  }
  db.prepare('UPDATE users SET photo = ? WHERE id = ?').run(imageUrl(req.file.filename), current.id);
  if (current.photo) removeImageFile(current.photo);
  res.json(serializeVolunteer(find(current.id)));
}
