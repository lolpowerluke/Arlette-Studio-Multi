import { readSettings } from '../models/settings.js';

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

// Whole days from a to b (YYYY-MM-DD)
export function daysBetween(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

// Returns an error message for a start date, or undefined when it is allowed.
// Between today + bufferDays and today + maxBufferDays (admin settings).
export async function startDateError(value, isIsoDate) {
  const { bufferDays, maxBufferDays } = await readSettings();
  if (!isIsoDate(value)) return 'Ongeldige datum';
  const min = earliestStartDate(bufferDays);
  const max = earliestStartDate(maxBufferDays);
  // Same wording as the Frontend (CartPage, RentalForm)
  if (value < min) return `Kies een startdatum vanaf ${formatDateNl(min)}`;
  if (value > max) return `Kies een startdatum tot ${formatDateNl(max)}`;
}

// 20 nov. 2026, like Frontend/src/lib/format.ts → formatDateNl()
const formatDateNl = (iso) => new Date(`${iso}T00:00:00Z`)
  .toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
