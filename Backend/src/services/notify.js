// The mails of the rental flow: who gets what, and the text.
//   order made     → klant, Arlette, babytheek
//   klaar          → babytheek, klant
//   opgehaald      → babytheek, klant, Arlette
//   terug          → babytheek, Arlette
//   released       → babytheek (inspection OK: the buggy is beschikbaar again; not when scrapped)
import db from '../config/db.js';
import { getSetting } from '../models/settings.js';
import { sendMail } from '../utils/mail.js';
import { toEuros } from '../utils/money.js';
import { rentalEnd } from '../constants/rental.js';

const formatDate = (iso) => iso && new Date(`${iso}T00:00:00Z`).toLocaleDateString('nl-BE', { timeZone: 'UTC' });
const euros = (cents) => `€ ${toEuros(cents ?? 0).toFixed(2).replace('.', ',')}`;

async function recipients(babytheekId) {
  const babytheek = babytheekId ? await db.get('SELECT * FROM babytheken WHERE id = ?', babytheekId) : null;
  return { babytheek, arlette: (await getSetting('arletteEmail')) || '' };
}

const rentalLine = (r) =>
  `- ${r.buggy_name} (${r.buggy_code}): ${formatDate(r.start_date)}${r.end_date ? ` tot ${formatDate(r.end_date)}` : ''}`;

const withEnd = (row) => row && { ...row, end_date: rentalEnd(row) };

/** Rental with its buggy, and the contact and babytheek of its order. */
export async function loadRental(id) {
  return withEnd(await db.get(`
    SELECT r.*, b.name AS buggy_name, b.code AS buggy_code,
      o.contact_name, o.email, o.phone, o.babytheek_id
    FROM rentals r
    JOIN buggies b ON b.id = r.buggy_id
    JOIN orders o ON o.id = r.order_id
    WHERE r.id = ?`, id));
}

export async function orderPlaced(orderId) {
  const order = await db.get('SELECT * FROM orders WHERE id = ?', orderId);
  const rentals = await db.all(`
    SELECT r.*, b.name AS buggy_name, b.code AS buggy_code FROM rentals r
    JOIN buggies b ON b.id = r.buggy_id WHERE r.order_id = ? ORDER BY r.id`, orderId);
  const { babytheek, arlette } = await recipients(order.babytheek_id);
  const lines = rentals.map(withEnd).map(rentalLine).join('\n');

  await sendMail({
    to: [order.email],
    subject: `Bevestiging reservering #${order.id}`,
    text: `Beste ${order.contact_name},\n\nWe hebben je reservering goed ontvangen:\n${lines}\n\n`
      + `Totaal: ${euros(order.total_price)}\n\nJe krijgt een bericht zodra de buggy klaarstaat`
      + `${babytheek ? ` bij ${babytheek.name}` : ''}.\n\nArlette`,
  });
  await sendMail({
    to: [arlette, babytheek?.email],
    subject: `Nieuwe reservering #${order.id}${babytheek ? ` (${babytheek.name})` : ''}`,
    text: `Nieuwe reservering #${order.id} voor ${order.contact_name} (${order.email}, ${order.phone}):\n${lines}\n\n`
      + `Totaal: ${euros(order.total_price)}`,
  });
}

const STEP_MAILS = {
  klaar: (r, b) => [
    { to: [r.email], subject: 'Je buggy staat klaar',
      text: `Beste ${r.contact_name},\n\nDe buggy ${r.buggy_name} (${r.buggy_code}) staat klaar om opgehaald te worden bij Arlette.\n\nArlette` },
    { to: [b?.email], subject: `Buggy ${r.buggy_code} staat klaar bij Arlette`,
      text: `De buggy ${r.buggy_name} (${r.buggy_code}) voor ${r.contact_name} staat klaar om opgehaald te worden.` },
  ],
  opgehaald: (r, b, arlette) => [
    { to: [r.email], subject: 'Je buggy is opgehaald',
      text: `Beste ${r.contact_name},\n\nDe buggy ${r.buggy_name} (${r.buggy_code}) is opgehaald.`
        + `${r.end_date ? ` Breng hem terug tegen ${formatDate(r.end_date)}.` : ''}\n\nVeel plezier!\nArlette` },
    { to: [b?.email, arlette], subject: `Buggy ${r.buggy_code} is vertrokken bij Arlette`,
      text: `De buggy ${r.buggy_name} (${r.buggy_code}) is opgehaald voor ${r.contact_name}.`
        + `${r.end_date ? ` Verwachte terugkeer: ${formatDate(r.end_date)}.` : ''}` },
  ],
  terug: (r, b, arlette) => [
    { to: [b?.email, arlette], subject: `Buggy ${r.buggy_code} is terug bij Arlette`,
      text: `De buggy ${r.buggy_name} (${r.buggy_code}) van ${r.contact_name} is terug bij Arlette en wordt geïnspecteerd.` },
  ],
  released: (r, b) => [
    { to: [b?.email], subject: `Buggy ${r.buggy_code} is goedgekeurd`,
      text: `De buggy ${r.buggy_name} (${r.buggy_code}) is na de uitlening aan ${r.contact_name} gekeurd en in orde.` },
  ],
};

/** Mails for a rental that just reached `step` (a rental status or 'released'); other steps send nothing. */
export async function rentalStep(rentalId, step) {
  if (!STEP_MAILS[step]) return;
  try {
    const rental = await loadRental(rentalId);
    const { babytheek, arlette } = await recipients(rental.babytheek_id);
    for (const mail of STEP_MAILS[step](rental, babytheek, arlette)) await sendMail(mail);
  } catch (err) {
    console.error(`${step} mails for rental ${rentalId} failed:`, err);
  }
}
