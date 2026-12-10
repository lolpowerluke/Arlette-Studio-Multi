import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isPositiveNumber } from '../utils/validate.js';
import {
  BUGGY_STATUSES, BUGGY_COLORS, SEAT_TYPES, LENDABLE_STATUS,
} from '../constants/buggy.js';
import { findBrandByName } from '../models/brands.js';
import { findTypeByName } from '../models/types.js';
import { isFeatureIdList } from '../models/features.js';
import * as Buggies from '../models/buggies.js';
import { readSettings } from '../models/settings.js';
import { imageUrl, removeImageFile } from '../middleware/upload.js';
import { isStaff } from '../constants/roles.js';

const toList = (value) =>
  [value].flat().filter(Boolean).flatMap((v) => String(v).split(',')).map((v) => v.trim()).filter(Boolean);

const parseBool = (value) => (value === 'true' ? true : value === 'false' ? false : undefined);

export const isLendable = (buggy) => buggy.status === LENDABLE_STATUS;

// Volunteers only ever see buggies a family can borrow right now.
export function visibleFor(user, buggy) {
  return isStaff(user) || isLendable(buggy);
}

async function getVisibleBuggy(req) {
  const buggy = await Buggies.findBuggy(Number(req.params.id));
  if (!buggy || !visibleFor(req.user, buggy)) throw ApiError.notFound('Buggy niet gevonden');
  return buggy;
}

const isOptionalString = (v) => v === undefined || typeof v === 'string';
const isOptionalOneOf = (list) => (v) => v === undefined || v === null || list.includes(v);

// Returns the input with brand and type in canonical spelling.
async function validateInput(body, id) {
  await validate(body, {
    intakeId: (v) => !isOptionalString(v) && 'Ongeldige intake ID',
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    type: async (v) => !(isNonEmptyString(v) && (await findTypeByName(v))) && 'Ongeldig buggy type',
    brand: async (v) =>
      (!isNonEmptyString(v) && 'Merk is verplicht') ||
      (!(await findBrandByName(v)) && 'Onbekend merk, voeg het eerst toe aan de merkenlijst'),
    model: (v) => !isOptionalString(v) && 'Ongeldig model',
    color: (v) => !isOptionalOneOf(BUGGY_COLORS)(v) && 'Ongeldige kleur',
    seatType: (v) => !isOptionalOneOf(SEAT_TYPES)(v) && 'Ongeldig type zitje',
    compatibleWith: async (v) =>
      !(Array.isArray(v) && v.every((x) => Number.isInteger(x) && x !== id) &&
        (await Buggies.existingIds([...new Set(v)])).length === new Set(v).size) && 'Ongeldige "past met" selectie',
    pricePerDay: async (v) => {
      const { minimumPrice } = await readSettings();
      return !(typeof v === 'number' && Number.isFinite(v) && v >= minimumPrice) &&
        `Prijs moet minstens € ${minimumPrice.toFixed(2)} zijn`;
    },
    description: (v) => !isOptionalString(v) && 'Ongeldige omschrijving',
    status: (v) => !BUGGY_STATUSES.includes(v) && 'Ongeldige status',
    zone: (v) => !isNonEmptyString(v) && 'Zone is verplicht',
    maxWeightKg: (v) => !isPositiveNumber(v) && 'Max gewicht moet een positief getal zijn',
    maxRentalMonths: (v) => !(Number.isInteger(v) && v > 0) && 'Max uitleentijd moet een positief geheel getal zijn',
    features: async (v) => !(await isFeatureIdList(v)) && 'Ongeldige kenmerken',
    isNew: (v) => typeof v !== 'boolean' && 'Nieuw moet true of false zijn',
  });
  return { ...body, brand: (await findBrandByName(body.brand)).name, type: (await findTypeByName(body.type)).name };
}

export async function list(req, res) {
  const { q, zone } = req.query;
  let statuses = toList(req.query.status).filter((s) => BUGGY_STATUSES.includes(s));

  // The volunteer catalogue (also when an admin views it) only lists buggies
  // that can be lent out. Only the staff buggy list (`all=true`) sees every status.
  if (!(isStaff(req.user) && parseBool(req.query.all))) {
    statuses = statuses.length ? statuses.filter((s) => s === LENDABLE_STATUS) : [LENDABLE_STATUS];
    if (!statuses.length) return res.json([]);
  }

  res.json(await Buggies.listBuggies({
    q: q?.trim(),
    zone: zone?.trim(),
    statuses,
    features: toList(req.query.features).map(Number).filter(Number.isInteger),
    isNew: parseBool(req.query.isNew),
  }));
}

export async function show(req, res) {
  res.json(await getVisibleBuggy(req));
}

export async function related(req, res) {
  const buggy = await getVisibleBuggy(req);

  const scored = (await Buggies.listBuggies({ statuses: [LENDABLE_STATUS] }))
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

/** "Past met": the buggies this one fits with that can be lent out now (also for admins). */
export async function compatible(req, res) {
  const buggy = await getVisibleBuggy(req);
  res.json((await Buggies.findBuggies(buggy.compatibleWith)).filter(isLendable));
}

// Prices are set by admins: a technieker's new buggy gets the minimum price,
// an edit keeps the current one, whatever the request says.
async function withAllowedPrice(req, buggy) {
  if (req.user.role === 'admin') return req.body;
  const pricePerDay = buggy ? buggy.pricePerDay : (await readSettings()).minimumPrice;
  return { ...req.body, pricePerDay };
}

export async function create(req, res) {
  const input = await validateInput(await withAllowedPrice(req));
  res.status(201).json(await Buggies.createBuggy(input));
}

export async function update(req, res) {
  const buggy = await getVisibleBuggy(req);
  const input = await validateInput(await withAllowedPrice(req, buggy), buggy.id);
  res.json(await Buggies.updateBuggy(buggy.id, input));
}

// Statuses the repair list can switch between; "uitgeleend" comes from rentals
const REPAIR_FLOW = [LENDABLE_STATUS, 'te_herstellen', 'in_reparatie'];

/** Quick status change from the dashboard's repair list. */
export async function setStatus(req, res) {
  const buggy = await getVisibleBuggy(req);
  await validate(req.body, {
    status: (v) => !REPAIR_FLOW.includes(v) && 'Status moet beschikbaar, te herstellen of in reparatie zijn',
  });
  if (!REPAIR_FLOW.includes(buggy.status)) {
    throw new ApiError('CONFLICT', 'Deze buggy is uitgeleend');
  }
  await Buggies.setBuggyStatus(buggy.id, req.body.status);
  res.json(await Buggies.findBuggy(buggy.id));
}

export async function remove(req, res) {
  const buggy = await getVisibleBuggy(req);
  await Buggies.deleteBuggy(buggy.id);
  buggy.images.forEach(removeImageFile);
  res.status(204).end();
}

export async function addImage(req, res) {
  const buggy = await Buggies.findBuggy(Number(req.params.id));
  if (!buggy) {
    removeImageFile(req.file.filename);
    throw ApiError.notFound('Buggy niet gevonden');
  }
  res.json(await Buggies.setBuggyImages(buggy.id, [...buggy.images, imageUrl(req.file.filename)]));
}

export async function removeImage(req, res) {
  const buggy = await getVisibleBuggy(req);
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || !buggy.images[index]) throw ApiError.notFound('Afbeelding niet gevonden');

  removeImageFile(buggy.images[index]);
  res.json(await Buggies.setBuggyImages(buggy.id, buggy.images.filter((_, i) => i !== index)));
}
