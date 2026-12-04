import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isPositiveNumber } from '../utils/validate.js';
import {
  BUGGY_STATUSES, BUGGY_FEATURES, BUGGY_COLORS, SEAT_TYPES, HIDDEN_FOR_VOLUNTEER,
} from '../constants/buggy.js';
import { findBrandByName } from '../models/brands.js';
import { findTypeByName } from '../models/types.js';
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

const isOptionalString = (v) => v === undefined || typeof v === 'string';
const isOptionalOneOf = (list) => (v) => v === undefined || v === null || list.includes(v);

// Returns the input with brand and type in canonical spelling.
function validateInput(body, id) {
  validate(body, {
    intakeId: (v) => !isOptionalString(v) && 'Ongeldige intake ID',
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    type: (v) => !(isNonEmptyString(v) && findTypeByName(v)) && 'Ongeldig buggy type',
    brand: (v) =>
      (!isNonEmptyString(v) && 'Merk is verplicht') ||
      (!findBrandByName(v) && 'Onbekend merk, voeg het eerst toe aan de merkenlijst'),
    model: (v) => !isOptionalString(v) && 'Ongeldig model',
    color: (v) => !isOptionalOneOf(BUGGY_COLORS)(v) && 'Ongeldige kleur',
    seatType: (v) => !isOptionalOneOf(SEAT_TYPES)(v) && 'Ongeldig type zitje',
    compatibleWith: (v) =>
      !(Array.isArray(v) && v.every((x) => Number.isInteger(x) && x !== id) &&
        Buggies.existingIds([...new Set(v)]).length === new Set(v).size) && 'Ongeldige "past met" selectie',
    pricePerDay: (v) => !(typeof v === 'number' && Number.isFinite(v) && v >= 0) && 'Prijs moet een getal ≥ 0 zijn',
    description: (v) => !isOptionalString(v) && 'Ongeldige omschrijving',
    status: (v) => !BUGGY_STATUSES.includes(v) && 'Ongeldige status',
    zone: (v) => !isNonEmptyString(v) && 'Zone is verplicht',
    maxWeightKg: (v) => !isPositiveNumber(v) && 'Max gewicht moet een positief getal zijn',
    maxRentalMonths: (v) => !(Number.isInteger(v) && v > 0) && 'Max uitleentijd moet een positief geheel getal zijn',
    features: (v) =>
      !(Array.isArray(v) && v.every((f) => BUGGY_FEATURES.includes(f))) && 'Ongeldige kenmerken',
    isNew: (v) => typeof v !== 'boolean' && 'Nieuw moet true of false zijn',
  });
  return { ...body, brand: findBrandByName(body.brand).name, type: findTypeByName(body.type).name };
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

/** "Past met": the buggies this one fits with that the user may see. */
export function compatible(req, res) {
  const buggy = getVisibleBuggy(req);
  res.json(Buggies.findBuggies(buggy.compatibleWith).filter((b) => visibleFor(req.user, b)));
}

export function create(req, res) {
  res.status(201).json(Buggies.createBuggy(validateInput(req.body)));
}

export function update(req, res) {
  const buggy = getVisibleBuggy(req);
  res.json(Buggies.updateBuggy(buggy.id, validateInput(req.body, buggy.id)));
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
