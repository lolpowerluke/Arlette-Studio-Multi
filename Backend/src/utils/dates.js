import { getSetting } from '../models/settings.js';

const toIso = (date) => date.toISOString().slice(0, 10);

// Earliest allowed start date (UTC): today + bufferDays
export function earliestStartDate(bufferDays) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + bufferDays);
  return toIso(date);
}

// YYYY-MM-DD + n months, clamped to the last day of the target month (31 jan + 1 = 28/29 feb)
export function addMonths(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return toIso(new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))));
}

// Returns an error message for a start date, or undefined when it is allowed
export function startDateError(value, isIsoDate) {
  const bufferDays = getSetting('bufferDays') ?? 0;
  if (!isIsoDate(value)) return 'Ongeldige datum';
  if (value < earliestStartDate(bufferDays)) {
    return `U kunt alleen een startdatum kiezen die ${bufferDays} dagen vanaf vandaag ligt.`;
  }
}
