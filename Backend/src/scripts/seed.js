import bcrypt from 'bcrypt';
import env from '../utils/env.js';
import db, { migrate } from '../config/db.js';
import { setSetting } from '../models/settings.js';
import { createBuggy } from '../models/buggies.js';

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

const buggies = [
  ['Mood', 'plooibuggy', 'Mutsy', 'beschikbaar', '1A', 15, 12, ['Opvouwbaar', 'Past in de auto', 'Extra opbergruimte'], 1],
  ['Oxford Cabin Lightweight Travel Stroller', 'plooibuggy', 'Maxi Cosi', 'beschikbaar', '1B', 22, 12, ['Opvouwbaar', 'Past in de auto', 'Trap- en stoeprandvriendelijk'], 0],
  ['Lara 2', 'plooibuggy', 'Maxi Cosi', 'uitgeleend', '1A', 22, 6, ['Opvouwbaar', 'Past in de auto'], 0],
  ['Geo3', 'onderstel', 'Joolz', 'beschikbaar', '2A', 15, 12, ['Uitneembare veiligheidsbeugel', 'Afneembare, wasbare bekleding'], 1],
  ['Aer2', 'onderstel', 'Joolz', 'beschikbaar', '2A', 22, 12, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte'], 0],
  ['Fox 5', 'onderstel', 'Bugaboo', 'beschikbaar', '2B', 22, 24, ['Geschikt voor zandstrand', 'Trap- en stoeprandvriendelijk', 'Extra opbergruimte', 'Afneembare, wasbare bekleding'], 0],
  ['Butterfly', 'plooibuggy', 'Bugaboo', 'te_herstellen', '3A', 22, 12, ['Opvouwbaar', 'Past in de auto', 'Uitneembare veiligheidsbeugel'], 0],
  ['Balios S Lux', 'zitje', 'Cybex', 'beschikbaar', '3A', 22, 12, ['Trap- en stoeprandvriendelijk', 'Afneembare, wasbare bekleding', 'Extra opbergruimte'], 1],
  ['Eezy S Twist+ 2', 'zitje', 'Cybex', 'in_reparatie', '3B', 22, 6, ['Opvouwbaar', 'Uitneembare veiligheidsbeugel'], 0],
  ['Sleek Bassinet', 'draagmand', 'Thule', 'beschikbaar', '3B', 22, 12, ['Opvouwbaar', 'Past in de auto', 'Afneembare, wasbare bekleding'], 0],
];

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
    INSERT INTO users (role, first_name, last_name, name, password_hash)
    VALUES ('admin', 'Gwen', 'Admin', 'Gwen', ?)
  `).run(passwordHash);

  const insertVolunteer = db.prepare(`
    INSERT INTO users (role, first_name, last_name, code, municipality) VALUES ('vrijwilliger', ?, ?, ?, ?)
  `);
  for (const v of volunteers) insertVolunteer.run(...v);

  const featureIds = {};
  const insertCategory = db.prepare('INSERT INTO feature_categories (name) VALUES (?)');
  const insertFeature = db.prepare('INSERT INTO features (category_id, label, info) VALUES (?, ?, ?)');
  for (const [category, list] of Object.entries(features)) {
    const categoryId = insertCategory.run(category).lastInsertRowid;
    for (const [label, info] of list) featureIds[label] = Number(insertFeature.run(categoryId, label, info).lastInsertRowid);
  }

  db.exec('UPDATE brands SET last_number = 0');
  for (const [name, type, brand, status, zone, maxWeightKg, maxRentalMonths, labels, isNew] of buggies) {
    createBuggy({
      name, type, brand, status, zone, maxWeightKg, maxRentalMonths, isNew,
      features: labels.map((label) => featureIds[label]),
      compatibleWith: [], pricePerDay: 0,
    });
  }

  setSetting('bufferDays', 15);
  setSetting('minimumPrice', 15.6);
  setSetting('theme', theme);
});

seed(await bcrypt.hash(env.admin.password, 12));
console.log('Seed complete');
