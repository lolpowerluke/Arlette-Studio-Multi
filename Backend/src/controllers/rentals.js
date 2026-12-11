import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { isNonEmptyString, isEmail, isPhone } from '../utils/validate.js';
import { setBuggyState } from '../models/buggies.js';
import * as Rentals from '../models/rentals.js';
import { serializeStaffRental } from '../utils/serialize.js';
import { RENTAL_STATUSES, NEXT_RENTAL_STATUS, CANCELLABLE_RENTAL_STATUSES } from '../constants/rental.js';
import { rentalStep } from '../services/notify.js';

// Contact fields of an order
export const contactRules = {
  contactName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
  email: (v) => !isEmail(v?.trim?.()) && 'Ongeldig e-mailadres',
  phone: (v) => !isPhone(v?.trim?.()) && 'Ongeldig telefoonnummer',
};

const toList = (value) => [value].flat().filter(Boolean).flatMap((v) => String(v).split(','));
const today = () => new Date().toISOString().slice(0, 10);

/** Werkplaats list. `status` filters (repeatable or comma separated); default: every rental still running. */
export async function list(req, res) {
  const asked = toList(req.query.status).filter((s) => RENTAL_STATUSES.includes(s));
  const statuses = asked.length ? asked : Object.keys(NEXT_RENTAL_STATUS).concat('terug');
  res.json((await Rentals.listRentals(statuses)).map((row) => serializeStaffRental(row, req.user.role)));
}

const NOTHING_DONE = { repairDone: false, cleaningDone: false };

// What the buggy becomes when its rental reaches a status
const BUGGY_EFFECT = {
  opgehaald: { status: 'uitgeleend' },
  // Back from the family: inspect it; repair and cleaning count as not done until the inspection says otherwise
  terug: { status: 'te_inspecteren', needsRepair: true, needsCleaning: true, ...NOTHING_DONE },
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
