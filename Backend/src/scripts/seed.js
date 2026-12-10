import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcrypt';
import env from '../utils/env.js';
import db, { migrate } from '../config/db.js';
import { setSetting } from '../models/settings.js';
import { createBuggy, setBuggyImages } from '../models/buggies.js';
import { imageUrl } from '../middleware/upload.js';

if (!env.admin.password) {
  console.error('Set ADMIN_PASSWORD in .env before seeding');
  process.exit(1);
}

await migrate();

const volunteers = [
  ['Jan', 'Allen', '075647', 'Molenbeek'],
  ['Sofie', 'Peeters', '381920', 'Schaarbeek'],
  ['Mohamed', 'El Amrani', '552013', 'Anderlecht'],
];

// [name, type, brand, model, color, seatType, status, zone, kg, months, price, labels, isNew, compatible (indexes)]
const buggies = [
  ['Mood', 'plooibuggy', 'Mutsy', 'Mood 2023', 'grijs', 'met_rijrichting', 'beschikbaar', '1A', 15, 12, 1.2, ['Opvouwbaar', 'Past in de auto', 'Extra opbergruimte'], 1, []],
  ['Oxford Cabin Lightweight Travel Stroller', 'plooibuggy', 'Maxi Cosi', 'Oxford Cabin', 'beige', 'met_rijrichting', 'beschikbaar', '1B', 22, 12, 1.0, ['Opvouwbaar', 'Past in de auto', 'Trap- en stoeprandvriendelijk'], 0, []],
  ['Lara 2', 'plooibuggy', 'Maxi Cosi', 'Lara2', 'blauw', 'met_rijrichting', 'uitgeleend', '1A', 22, 6, 0.9, ['Opvouwbaar', 'Past in de auto'], 0, []],
  ['Geo3', 'onderstel', 'Joolz', 'Geo3 Mono', 'groen', 'omkeerbaar', 'beschikbaar', '2A', 15, 12, 1.5, ['Uitneembare veiligheidsbeugel', 'Afneembare, wasbare bekleding'], 1, []],
  ['Aer2', 'onderstel', 'Joolz', 'Aer+', 'bruin', 'omkeerbaar', 'beschikbaar', '2A', 22, 12, 1.4, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte'], 0, []],
  ['Fox 5', 'onderstel', 'Bugaboo', 'Fox 5', 'multi', 'omkeerbaar', 'beschikbaar', '2B', 22, 24, 2.0, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte', 'Afneembare, wasbare bekleding'], 0, []],
  ['Butterfly', 'plooibuggy', 'Bugaboo', 'Butterfly 2', 'oranje', 'met_rijrichting', 'te_herstellen', '3A', 22, 12, 1.1, ['Opvouwbaar', 'Past in de auto', 'Uitneembare veiligheidsbeugel'], 0, []],
  ['Balios S Lux', 'zitje', 'Cybex', 'Balios S Lux', 'grijs', 'omkeerbaar', 'beschikbaar', '3A', 22, 12, 0.8, ['Trap- en stoeprandvriendelijk', 'Afneembare, wasbare bekleding', 'Extra opbergruimte'], 1, [3]],
  ['Eezy S Twist+ 2', 'zitje', 'Cybex', 'Eezy S Twist+ 2', 'blauw', 'omkeerbaar', 'in_reparatie', '3B', 22, 6, 0.8, ['Opvouwbaar', 'Uitneembare veiligheidsbeugel'], 0, [4]],
  ['Sleek Bassinet', 'draagmand', 'Thule', 'Sleek Bassinet', 'beige', 'tegen_rijrichting', 'beschikbaar', '3B', 9, 6, 0.7, ['Opvouwbaar', 'Past in de auto', 'Afneembare, wasbare bekleding'], 0, [3, 5]],
];

const rentals = [
  // [buggy index, volunteer index, contact, email, phone, start]
  [2, 0, 'Fatima Benali', 'fatima.benali@example.com', '0470 12 34 56', '2026-11-20'],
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

const seed = db.transaction((passwordHash) => {
  db.exec('DELETE FROM rentals; DELETE FROM sessions; DELETE FROM buggies; DELETE FROM users; DELETE FROM features; DELETE FROM feature_categories; DELETE FROM settings;');

  db.prepare(`
    INSERT INTO users (role, first_name, last_name, name, password_hash, photo)
    VALUES ('admin', 'Gwen', 'Admin', 'Gwen', ?, ?)
  `).run(passwordHash, seedImage('admin'));

  const insertVolunteer = db.prepare(`
    INSERT INTO users (role, first_name, last_name, code, municipality) VALUES ('vrijwilliger', ?, ?, ?, ?)
  `);
  const setPhoto = db.prepare('UPDATE users SET photo = ? WHERE id = ?');
  const volunteerIds = volunteers.map((v, i) => {
    const id = Number(insertVolunteer.run(...v).lastInsertRowid);
    setPhoto.run(seedImage(`volunteer-${i + 1}`), id);
    return id;
  });

  const featureIds = {};
  const insertCategory = db.prepare('INSERT INTO feature_categories (name) VALUES (?)');
  const insertFeature = db.prepare('INSERT INTO features (category_id, label, info) VALUES (?, ?, ?)');
  for (const [category, list] of Object.entries(features)) {
    const categoryId = insertCategory.run(category).lastInsertRowid;
    for (const [label, info] of list) featureIds[label] = Number(insertFeature.run(categoryId, label, info).lastInsertRowid);
  }

  db.exec('UPDATE brands SET last_number = 0');
  const buggyIds = [];
  buggies.forEach(([name, type, brand, model, color, seatType, status, zone, maxWeightKg, maxRentalMonths,
    pricePerDay, labels, isNew, compatible], i) => {
    const { id } = createBuggy({
      intakeId: `INT-${String(i + 1).padStart(3, '0')}`,
      name, type, brand, model, color, seatType, status, zone, maxWeightKg, maxRentalMonths, pricePerDay, isNew,
      description: `${brand} ${model}: ${labels.join(', ').toLowerCase()}.`,
      features: labels.map((label) => featureIds[label]),
      compatibleWith: compatible.map((j) => buggyIds[j]),
    });
    setBuggyImages(id, [seedImage(`buggy-${i + 1}`)]);
    buggyIds.push(id);
  });

  const insertRental = db.prepare(`
    INSERT INTO rentals (buggy_id, volunteer_id, contact_name, email, phone, start_date) VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const [buggy, volunteer, ...rest] of rentals) insertRental.run(buggyIds[buggy], volunteerIds[volunteer], ...rest);

  setSetting('bufferDays', 28);
  setSetting('maxBufferDays', 112);
  setSetting('maxRentalDays', 365);
  setSetting('minimumPrice', 15.6);
  setSetting('theme', theme);
});

seed(await bcrypt.hash(env.admin.password, 12));
console.log('Seed complete');
