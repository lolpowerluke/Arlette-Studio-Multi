import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isPositiveNumber } from '../utils/validate.js';
import { BUGGY_STATUSES, BUGGY_FEATURES, HIDDEN_FOR_VOLUNTEER } from '../constants/buggy.js';
import * as Buggies from '../models/buggies.js';
import { imageUrl, removeImageFile } from '../middleware/upload.js';
import { renderPassport } from '../views/passport.js';

const isAdmin = (req) => req.user.role === 'admin';

const toList = (value) =>
  [value].flat().filter(Boolean).flatMap((v) => String(v).split(',')).map((v) => v.trim()).filter(Boolean);

const parseBool = (value) => (value === 'true' ? true : value === 'false' ? false : undefined);

export function visibleFor(user, buggy) {
  return user.role === 'admin' || !HIDDEN_FOR_VOLUNTEER.includes(buggy.status);
}

function getVisibleBuggy(req) {
  const buggy = Buggies.findBuggy(Number(req.params.id));
  if (!buggy || !visibleFor(req.user, buggy)) throw ApiError.notFound('Buggy niet gevonden');
  return buggy;
}

function validateInput(body) {
  validate(body, {
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    brand: (v) => !isNonEmptyString(v) && 'Merk is verplicht',
    status: (v) => !BUGGY_STATUSES.includes(v) && 'Ongeldige status',
    zone: (v) => !isNonEmptyString(v) && 'Zone is verplicht',
    maxWeightKg: (v) => !isPositiveNumber(v) && 'Max gewicht moet een positief getal zijn',
    maxRentalMonths: (v) => !(Number.isInteger(v) && v > 0) && 'Max uitleentijd moet een positief geheel getal zijn',
    features: (v) =>
      !(Array.isArray(v) && v.every((f) => BUGGY_FEATURES.includes(f))) && 'Ongeldige kenmerken',
    isNew: (v) => typeof v !== 'boolean' && 'Nieuw moet true of false zijn',
  });
}

export function list(req, res) {
  const { q, zone } = req.query;
  let statuses = toList(req.query.status).filter((s) => BUGGY_STATUSES.includes(s));

  if (!isAdmin(req)) {
    const allowed = parseBool(req.query.includeLent)
      ? ['beschikbaar', 'uitgeleend']
      : ['beschikbaar'];
    statuses = statuses.length ? statuses.filter((s) => allowed.includes(s)) : allowed;
    if (!statuses.length) return res.json([]);
  }

  res.json(Buggies.listBuggies({
    q: q?.trim(),
    zone: zone?.trim(),
    statuses,
    features: toList(req.query.features).filter((f) => BUGGY_FEATURES.includes(f)),
    isNew: parseBool(req.query.isNew),
  }));
}

export function show(req, res) {
  res.json(getVisibleBuggy(req));
}

export function related(req, res) {
  const buggy = getVisibleBuggy(req);

  const scored = Buggies.listBuggies({ statuses: ['beschikbaar'] })
    .filter((other) => other.id !== buggy.id)
    .map((other) => ({
      other,
      score:
        other.features.filter((f) => buggy.features.includes(f)).length +
        (other.brand === buggy.brand ? 2 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  res.json(scored.slice(0, 4).map(({ other }) => other));
}

export function create(req, res) {
  validateInput(req.body);
  res.status(201).json(Buggies.createBuggy(req.body));
}

export function update(req, res) {
  getVisibleBuggy(req);
  validateInput(req.body);
  res.json(Buggies.updateBuggy(Number(req.params.id), req.body));
}

export function remove(req, res) {
  const buggy = getVisibleBuggy(req);
  Buggies.deleteBuggy(buggy.id);
  buggy.images.forEach(removeImageFile);
  res.status(204).end();
}

export function addImage(req, res) {
  const buggy = Buggies.findBuggy(Number(req.params.id));
  if (!buggy) {
    removeImageFile(req.file.filename);
    throw ApiError.notFound('Buggy niet gevonden');
  }
  res.json(Buggies.setBuggyImages(buggy.id, [...buggy.images, imageUrl(req.file.filename)]));
}

export function removeImage(req, res) {
  const buggy = getVisibleBuggy(req);
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || !buggy.images[index]) throw ApiError.notFound('Afbeelding niet gevonden');

  removeImageFile(buggy.images[index]);
  res.json(Buggies.setBuggyImages(buggy.id, buggy.images.filter((_, i) => i !== index)));
}

export function passport(req, res) {
  res.type('html').send(renderPassport(getVisibleBuggy(req)));
}
