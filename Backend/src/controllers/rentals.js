import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isEmail, isPhone, isIsoDate } from '../utils/validate.js';
import { findBuggy, setBuggyState, setBuggyStatus } from '../models/buggies.js';
import * as Rentals from '../models/rentals.js';
import { serializeStaffRental } from '../utils/serialize.js';
import { RENTAL_STATUSES, NEXT_RENTAL_STATUS, CANCELLABLE_RENTAL_STATUSES } from '../constants/rental.js';
import { startDateError } from '../utils/dates.js';
import { visibleFor, isLendable } from './buggies.js';
import { rentalStep } from '../services/notify.js';

// Contact fields shared by single rentals and orders
export const contactRules = {
  contactName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
  email: (v) => !isEmail(v) && 'Ongeldig e-mailadres',
  phone: (v) => !isPhone(v) && 'Ongeldig telefoonnummer',
};

// Legacy single-buggy rental; the UI now uses POST /api/orders
export async function create(req, res) {
  await validate(req.body, {
    buggyId: (v) => !Number.isInteger(v) && 'Kies een buggy',
    ...contactRules,
    startDate: (v) => startDateError(v, isIsoDate),
  });

  const buggy = await findBuggy(req.body.buggyId);
  if (!buggy || !visibleFor(req.user, buggy)) throw ApiError.notFound('Buggy niet gevonden');
  if (!isLendable(buggy)) throw ApiError.validation({ buggyId: 'Deze buggy is niet beschikbaar' });

  const rental = {
    buggyId: buggy.id,
    contactName: req.body.contactName.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    startDate: req.body.startDate,
  };

  const { id } = await db.transaction(async () => {
    await setBuggyStatus(buggy.id, 'gereserveerd');
    return db.run(`
      INSERT INTO rentals (buggy_id, volunteer_id, contact_name, email, phone, start_date)
      VALUES (@buggyId, @volunteerId, @contactName, @email, @phone, @startDate)
    `, { ...rental, volunteerId: req.user.id });
  });

  res.status(201).json({ id, ...rental });
}

const toList = (value) => [value].flat().filter(Boolean).flatMap((v) => String(v).split(','));
const today = () => new Date().toISOString().slice(0, 10);

/** Werkplaats list. `status` filters (repeatable or comma separated); default: every rental still running. */
export async function list(req, res) {
  const asked = toList(req.query.status).filter((s) => RENTAL_STATUSES.includes(s));
  const statuses = asked.length ? asked : Object.keys(NEXT_RENTAL_STATUS).concat('terug');
  res.json((await Rentals.listRentals(statuses)).map((row) => serializeStaffRental(row, req.user.role)));
}

// What the buggy becomes when its rental reaches a status
const BUGGY_EFFECT = {
  opgehaald: { status: 'uitgeleend' },
  // Back from the family: inspect it; repair and cleaning count as not done until the inspection says otherwise
  terug: { status: 'te_inspecteren', needsRepair: true, needsCleaning: true },
  geannuleerd: { status: 'beschikbaar' },
};

/** Moves a rental one step forward, or cancels it (admin, before pickup). */
export async function setStatus(req, res) {
  const rental = await Rentals.findRental(Number(req.params.id));
  if (!rental) throw ApiError.notFound('Verhuur niet gevonden');
  const next = req.body?.status;

  if (next === 'geannuleerd') {
    if (req.user.role !== 'admin') throw new ApiError('FORBIDDEN', 'Alleen een admin kan een verhuur annuleren');
    if (!CANCELLABLE_RENTAL_STATUSES.includes(rental.status)) {
      throw new ApiError('CONFLICT', 'Een opgehaalde buggy kan niet meer geannuleerd worden');
    }
  } else if (!RENTAL_STATUSES.includes(next)) {
    throw ApiError.validation({ status: 'Ongeldige status' });
  } else if (NEXT_RENTAL_STATUS[rental.status] !== next) {
    throw new ApiError('CONFLICT', `Deze verhuur kan niet van "${rental.status}" naar "${next}"`);
  }

  await db.transaction(async () => {
    await Rentals.setRentalStatus(rental.id, next, next === 'terug' ? today() : undefined);
    if (BUGGY_EFFECT[next]) await setBuggyState(rental.buggy_id, BUGGY_EFFECT[next]);
  });
  await rentalStep(rental.id, next);
  res.json(serializeStaffRental(await Rentals.findRental(rental.id), req.user.role));
}
