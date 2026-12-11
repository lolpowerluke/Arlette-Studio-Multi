import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcrypt';
import env from '../utils/env.js';
import db, { migrate } from '../config/db.js';
import { setSetting } from '../models/settings.js';
import { createBuggy, setBuggyImages } from '../models/buggies.js';
import { imageUrl } from '../middleware/upload.js';
import { rentalPrice } from '../constants/rental.js';
import { addMonths } from '../utils/dates.js';
import { toCents } from '../utils/money.js';

if (!env.admin.password) {
  console.error('Set ADMIN_PASSWORD in .env before seeding');
  process.exit(1);
}

await migrate();

// [name, email, address]
const babytheken = [
  ['Babytheek Molenbeek', 'molenbeek@babytheek.example', 'Graaf van Vlaanderenstraat 1, 1080 Molenbeek'],
  ['Babytheek Schaarbeek', 'schaarbeek@babytheek.example', 'Haachtsesteenweg 2, 1030 Schaarbeek'],
];

// [first, last, code, municipality, babytheek index]
const volunteers = [
  ['Jan', 'Allen', '075647', 'Molenbeek', 0],
  ['Sofie', 'Peeters', '381920', 'Schaarbeek', 1],
  ['Mohamed', 'El Amrani', '552013', 'Anderlecht', 0],
];

// [name, type, brand, model, color, seatType, status, zone, kg, months, price, labels, isNew, compatible (indexes)]
const buggies = [
  ['Mood', 'plooibuggy', 'Mutsy', 'Mood 2023', 'grijs', 'met_rijrichting', 'gereserveerd', '1A', 15, 12, 1.2, ['Opvouwbaar', 'Past in de auto', 'Extra opbergruimte'], 1, []],
  ['Oxford Cabin Lightweight Travel Stroller', 'plooibuggy', 'Maxi Cosi', 'Oxford Cabin', 'beige', 'met_rijrichting', 'beschikbaar', '1B', 22, 12, 1.0, ['Opvouwbaar', 'Past in de auto', 'Trap- en stoeprandvriendelijk'], 0, []],
  ['Lara 2', 'plooibuggy', 'Maxi Cosi', 'Lara2', 'blauw', 'met_rijrichting', 'uitgeleend', '1A', 22, 6, 0.9, ['Opvouwbaar', 'Past in de auto'], 0, []],
  ['Geo3', 'onderstel', 'Joolz', 'Geo3 Mono', 'groen', 'omkeerbaar', 'beschikbaar', '2A', 15, 12, 1.5, ['Uitneembare veiligheidsbeugel', 'Afneembare, wasbare bekleding'], 1, []],
  ['Aer2', 'onderstel', 'Joolz', 'Aer+', 'bruin', 'omkeerbaar', 'uitgeleend', '2A', 22, 12, 1.4, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte'], 0, []],
  ['Fox 5', 'onderstel', 'Bugaboo', 'Fox 5', 'multi', 'omkeerbaar', 'gereserveerd', '2B', 22, 24, 2.0, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte', 'Afneembare, wasbare bekleding'], 0, []],
  ['Butterfly', 'plooibuggy', 'Bugaboo', 'Butterfly 2', 'oranje', 'met_rijrichting', 'te_herstellen', '3A', 22, 12, 1.1, ['Opvouwbaar', 'Past in de auto', 'Uitneembare veiligheidsbeugel'], 0, []],
  ['Balios S Lux', 'zitje', 'Cybex', 'Balios S Lux', 'grijs', 'omkeerbaar', 'te_inspecteren', '3A', 22, 12, 0.8, ['Trap- en stoeprandvriendelijk', 'Afneembare, wasbare bekleding', 'Extra opbergruimte'], 1, [3]],
  ['Eezy S Twist+ 2', 'zitje', 'Cybex', 'Eezy S Twist+ 2', 'blauw', 'omkeerbaar', 'in_reparatie', '3B', 22, 6, 0.8, ['Opvouwbaar', 'Uitneembare veiligheidsbeugel'], 0, [4]],
  ['Sleek Bassinet', 'draagmand', 'Thule', 'Sleek Bassinet', 'beige', 'tegen_rijrichting', 'beschikbaar', '3B', 9, 6, 0.7, ['Opvouwbaar', 'Past in de auto', 'Afneembare, wasbare bekleding'], 0, [3, 5]],
  // New, waiting for its intake in the werkplaats
  ['Kite', 'plooibuggy', 'Joolz', 'Aer+ Kite', 'grijs', 'met_rijrichting', 'intake', '4A', 22, 12, 1.2, ['Opvouwbaar', 'Past in de auto'], 1, []],
];

// One rental per werkplaats step; the buggy statuses above match
const rentals = [
  // [buggy index, volunteer index, contact, email, phone, start, months, status]
  // Returns in a few months
  [2, 0, 'Fatima Benali', 'fatima.benali@example.com', '+32470123456', '2026-11-20', 4, 'opgehaald'],
  // Overdue: should have returned weeks ago
  [4, 1, 'Lucas Dubois', 'lucas.dubois@example.com', '+32485987654', '2026-08-15', 3, 'opgehaald'],
  // Still to prep
  [0, 2, 'Amira Haddad', 'amira.haddad@example.com', '+32476554433', '2027-01-04', 6, 'gereserveerd'],
  // Prepped, waiting for pickup
  [5, 0, 'Tom Janssens', 'tom.janssens@example.com', '+32498112233', '2026-12-14', 3, 'klaar'],
  // Back, waiting for inspection
  [7, 1, 'Nora Claes', 'nora.claes@example.com', '+32479667788', '2026-09-01', 3, 'terug'],
];

const SEED_IMAGE = path.join(import.meta.dirname, 'assets', 'example_buggy.png');

// Own copy per record, deletes remove files
function seedImage(name) {
  fs.mkdirSync(env.uploads.dir, { recursive: true });
  const filename = `seed-${name}.png`;
  fs.copyFileSync(SEED_IMAGE, path.join(env.uploads.dir, filename));
  return imageUrl(filename);
}

// Category → [label, info]. TODO: info texts from Figma
const features = {
  draagmand: [
    ['Extra opbergruimte', 'Een ruime zitting en extra opbergruimte voor alles wat je onderweg nodig hebt.'],
  ],
  zitje: [
    ['Uitneembare veiligheidsbeugel', 'Een stevige zitting met veiligheidsbeugel die je kind goed ondersteunt.'],
    ['Afneembare, wasbare bekleding', 'Bekleding die je eraf haalt en wast.'],
  ],
  wielen: [
    ['Geschikt voor zandstrand', 'Grote, stevige wielen die ook over zand rijden.'],
    ['Trap- en stoeprandvriendelijk', 'Wielen die makkelijk over trappen en stoepranden gaan.'],
  ],
  frame: [
    ['Opvouwbaar', 'Een lichte buggy die snel opvouwt.'],
    ['Past in de auto', 'Past opgeplooid in de koffer van de auto.'],
  ],
};

const theme = {
  background1: '#F4EFD7',
  background2: '#95CBBD',
  textOnBackground1: '#2F3130',
  textOnBackground2: '#2F3130',
  textOnButton: '#F4EFD7',
  accent1: '#E6496F',
  accent2: '#95CBBD',
};

const passwordHash = await bcrypt.hash(env.admin.password, 12);

await db.transaction(async () => {
  for (const table of ['rentals', 'orders', 'sessions', 'buggy_features', 'buggies', 'users', 'babytheken', 'features', 'feature_categories', 'settings']) {
    await db.run(`DELETE FROM ${table}`);
  }

  await db.run(`
    INSERT INTO users (role, first_name, last_name, email, password_hash, photo)
    VALUES ('admin', 'Gwen', 'Admin', ?, ?, ?)
  `, env.admin.email, passwordHash, seedImage('admin'));
  // Same password as the admin
  await db.run(`
    INSERT INTO users (role, first_name, last_name, email, password_hash)
    VALUES ('technieker', 'Jens', 'Technieker', 'technieker@example.com', ?)
  `, passwordHash);
  // Development only: quick technieker login tech / tech (the login form accepts it as e-mail in dev)
  if (env.server.environment === 'development') {
    await db.run(`
      INSERT INTO users (role, first_name, last_name, email, password_hash)
      VALUES ('technieker', 'Tech', 'Dev', 'tech', ?)
    `, await bcrypt.hash('tech', 12));
  }

  const babytheekIds = [];
  for (const b of babytheken) {
    babytheekIds.push((await db.run('INSERT INTO babytheken (name, email, address) VALUES (?, ?, ?)', ...b)).id);
  }

  const volunteerIds = [];
  for (const [i, [first, last, code, municipality, babytheek]] of volunteers.entries()) {
    const { id } = await db.run(`
      INSERT INTO users (role, first_name, last_name, code, municipality, babytheek_id) VALUES ('vrijwilliger', ?, ?, ?, ?, ?)
    `, first, last, code, municipality, babytheekIds[babytheek]);
    await db.run('UPDATE users SET photo = ? WHERE id = ?', seedImage(`volunteer-${i + 1}`), id);
    volunteerIds.push(id);
  }

  const featureIds = {};
  for (const [category, list] of Object.entries(features)) {
    const { id: categoryId } = await db.run('INSERT INTO feature_categories (name) VALUES (?)', category);
    for (const [label, info] of list) {
      ({ id: featureIds[label] } = await db.run('INSERT INTO features (category_id, label, info) VALUES (?, ?, ?)', categoryId, label, info));
    }
  }

  await db.run('UPDATE brands SET last_number = 0');
  const buggyIds = [];
  for (const [i, [name, type, brand, model, color, seatType, status, zone, maxWeightKg, maxRentalMonths,
    pricePerDay, labels, isNew, compatible]] of buggies.entries()) {
    const { id } = await createBuggy({
      intakeId: `INT-${String(i + 1).padStart(3, '0')}`,
      name, type, brand, model, color, seatType, status, zone, maxWeightKg, maxRentalMonths, pricePerDay, isNew,
      description: `${brand} ${model}: ${labels.join(', ').toLowerCase()}.`,
      features: labels.map((label) => featureIds[label]),
      compatibleWith: compatible.map((j) => buggyIds[j]),
    });
    await setBuggyImages(id, [seedImage(`buggy-${i + 1}`)]);
    buggyIds.push(id);
  }

  for (const [buggy, volunteer, contact, email, phone, start, months, status] of rentals) {
    const pricePerDay = buggies[buggy][10];
    const { price } = rentalPrice(pricePerDay, start, months);
    const returnedAt = status === 'terug' ? addMonths(start, months) : null;
    const { id: orderId } = await db.run(`
      INSERT INTO orders (volunteer_id, babytheek_id, contact_name, email, phone, total_price)
      VALUES (?, (SELECT babytheek_id FROM users WHERE id = ?), ?, ?, ?, ?)
    `, volunteerIds[volunteer], volunteerIds[volunteer], contact, email, phone, toCents(price));
    await db.run(`
      INSERT INTO rentals (order_id, buggy_id, start_date, months, price_per_day, price, status, returned_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, orderId, buggyIds[buggy], start, months, toCents(pricePerDay), toCents(price), status, returnedAt);
  }
  // Repair and cleaning are not done until the inspection says so
  await db.run("UPDATE buggies SET needs_repair = 1, needs_cleaning = 1 WHERE status IN ('te_inspecteren', 'intake')");
  await db.run("UPDATE buggies SET needs_repair = 1 WHERE status IN ('te_herstellen', 'in_reparatie')");

  await setSetting('bufferDays', 28);
  await setSetting('maxBufferDays', 112);
  await setSetting('maxRentalDays', 365);
  await setSetting('minimumPrice', 70); // € 0,70/dag: the cheapest seeded buggy
  await setSetting('theme', theme);
  await setSetting('arletteEmail', 'info@arlette.example');
});

await db.close();
console.log('Seed complete');
