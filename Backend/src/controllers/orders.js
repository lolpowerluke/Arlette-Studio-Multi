import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { validate, isIsoDate } from '../utils/validate.js';
import { findBuggy } from '../models/buggies.js';
import { addMonths, startDateError } from '../utils/dates.js';
import { allowedMonths } from '../constants/rental.js';
import { getSetting } from '../models/settings.js';
import { visibleFor } from './buggies.js';
import { contactRules } from './rentals.js';

// Checks every cart item; errors are keyed "items.<i>.<field>" so the UI can mark the row
function checkItems(items, user) {
  if (!Array.isArray(items) || items.length === 0) {
    throw ApiError.validation({ items: 'Je lijst is leeg' });
  }

  const fields = {};
  const seen = new Set();
  const maxRentalDays = getSetting('maxRentalDays') ?? 0;
  const checked = items.map((item, i) => {
    const key = (field) => `items.${i}.${field}`;
    const buggy = Number.isInteger(item?.buggyId) ? findBuggy(item.buggyId) : null;

    if (!buggy || !visibleFor(user, buggy)) {
      fields[key('buggyId')] = 'Buggy niet gevonden';
    } else if (seen.has(buggy.id)) {
      fields[key('buggyId')] = 'Deze buggy staat al in je lijst';
    }
    if (buggy) seen.add(buggy.id);

    const dateError = startDateError(item?.startDate, isIsoDate);
    if (dateError) fields[key('startDate')] = dateError;

    if (!dateError && buggy) {
      const months = allowedMonths(item.startDate, buggy.maxRentalMonths, maxRentalDays);
      if (!months.includes(item?.months)) {
        fields[key('months')] = months.length
          ? `Kies een periode van ${months[0]} tot ${months.at(-1)} maanden`
          : 'Deze buggy kan niet zo lang uitgeleend worden';
      }
    }

    return { buggy, startDate: item?.startDate, months: item?.months };
  });

  if (Object.keys(fields).length) throw ApiError.validation(fields);
  return checked;
}

export function create(req, res) {
  validate(req.body, contactRules);
  const items = checkItems(req.body.items, req.user);

  const contact = {
    contactName: req.body.contactName.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
  };

  const insertOrder = db.prepare(`
    INSERT INTO orders (volunteer_id, contact_name, email, phone)
    VALUES (@volunteerId, @contactName, @email, @phone)
  `);
  const insertRental = db.prepare(`
    INSERT INTO rentals (order_id, buggy_id, volunteer_id, contact_name, email, phone, start_date, end_date, months)
    VALUES (@orderId, @buggyId, @volunteerId, @contactName, @email, @phone, @startDate, @endDate, @months)
  `);

  // All rentals or none
  // TODO: set buggies to uitgeleend once team confirms (same as POST /api/rentals)
  const order = db.transaction(() => {
    const volunteerId = req.user.id;
    const orderId = Number(insertOrder.run({ ...contact, volunteerId }).lastInsertRowid);
    const rentals = items.map(({ buggy, startDate, months }) => {
      const endDate = addMonths(startDate, months);
      const { lastInsertRowid } = insertRental.run({
        ...contact, orderId, volunteerId, buggyId: buggy.id, startDate, endDate, months,
      });
      return { rentalId: Number(lastInsertRowid), buggyId: buggy.id, startDate, endDate, months };
    });
    return { id: orderId, ...contact, items: rentals };
  })();

  res.status(201).json(order);
}
