import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isEmail, isPhone, isIsoDate } from '../utils/validate.js';
import { getSetting } from '../models/settings.js';
import { findBuggy } from '../models/buggies.js';
import { visibleFor } from './buggies.js';

function earliestStartDate(bufferDays) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + bufferDays);
  return date.toISOString().slice(0, 10);
}

export function create(req, res) {
  const bufferDays = getSetting('bufferDays') ?? 0;
  const earliest = earliestStartDate(bufferDays);

  validate(req.body, {
    buggyId: (v) => !Number.isInteger(v) && 'Kies een buggy',
    contactName: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    email: (v) => !isEmail(v) && 'Ongeldig e-mailadres',
    phone: (v) => !isPhone(v) && 'Ongeldig telefoonnummer',
    startDate: (v) => {
      if (!isIsoDate(v)) return 'Ongeldige datum';
      if (v < earliest) {
        return `U kunt alleen een startdatum kiezen die ${bufferDays} dagen vanaf vandaag ligt.`;
      }
    },
  });

  const buggy = findBuggy(req.body.buggyId);
  if (!buggy || !visibleFor(req.user, buggy)) throw ApiError.notFound('Buggy niet gevonden');

  // TODO: set buggy to uitgeleend once team confirms
  const rental = {
    buggyId: buggy.id,
    contactName: req.body.contactName.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    startDate: req.body.startDate,
  };

  const { lastInsertRowid } = db.prepare(`
    INSERT INTO rentals (buggy_id, volunteer_id, contact_name, email, phone, start_date)
    VALUES (@buggyId, @volunteerId, @contactName, @email, @phone, @startDate)
  `).run({ ...rental, volunteerId: req.user.id });

  res.status(201).json({ id: Number(lastInsertRowid), ...rental });
}
