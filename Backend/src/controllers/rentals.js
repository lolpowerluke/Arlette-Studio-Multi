import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isEmail, isPhone, isIsoDate } from '../utils/validate.js';
import { findBuggy } from '../models/buggies.js';
import { startDateError } from '../utils/dates.js';
import { visibleFor, isLendable } from './buggies.js';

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

  // TODO: set buggy to uitgeleend once team confirms
  const rental = {
    buggyId: buggy.id,
    contactName: req.body.contactName.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    startDate: req.body.startDate,
  };

  const { id } = await db.run(`
    INSERT INTO rentals (buggy_id, volunteer_id, contact_name, email, phone, start_date)
    VALUES (@buggyId, @volunteerId, @contactName, @email, @phone, @startDate)
  `, { ...rental, volunteerId: req.user.id });

  res.status(201).json({ id, ...rental });
}
