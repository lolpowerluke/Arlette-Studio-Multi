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
  ['Mood', 'plooibuggy', 'Mutsy', 'beschikbaar', '1A', 15, 12, ['opvouwbaar', 'kan_in_auto', 'extra_opbergruimte'], 1],
  ['Oxford Cabin Lightweight Travel Stroller', 'plooibuggy', 'Maxi Cosi', 'beschikbaar', '1B', 22, 12, ['opvouwbaar', 'kan_in_auto', 'trap_stoeprandvriendelijk'], 0],
  ['Lara 2', 'plooibuggy', 'Maxi Cosi', 'uitgeleend', '1A', 22, 6, ['opvouwbaar', 'kan_in_auto'], 0],
  ['Geo3', 'onderstel', 'Joolz', 'beschikbaar', '2A', 15, 12, ['uitneembare_veiligheidsbeugel', 'afneembare_wasbare_bekleding'], 1],
  ['Aer2', 'onderstel', 'Joolz', 'beschikbaar', '2A', 22, 12, ['zandstrand_geschikt', 'trap_stoeprandvriendelijk', 'extra_opbergruimte'], 0],
  ['Fox 5', 'onderstel', 'Bugaboo', 'beschikbaar', '2B', 22, 24, ['zandstrand_geschikt', 'trap_stoeprandvriendelijk', 'extra_opbergruimte', 'afneembare_wasbare_bekleding'], 0],
  ['Butterfly', 'plooibuggy', 'Bugaboo', 'te_herstellen', '3A', 22, 12, ['opvouwbaar', 'kan_in_auto', 'uitneembare_veiligheidsbeugel'], 0],
  ['Balios S Lux', 'zitje', 'Cybex', 'beschikbaar', '3A', 22, 12, ['trap_stoeprandvriendelijk', 'afneembare_wasbare_bekleding', 'extra_opbergruimte'], 1],
  ['Eezy S Twist+ 2', 'zitje', 'Cybex', 'in_reparatie', '3B', 22, 6, ['opvouwbaar', 'uitneembare_veiligheidsbeugel'], 0],
  ['Sleek Bassinet', 'draagmand', 'Thule', 'beschikbaar', '3B', 22, 12, ['opvouwbaar', 'kan_in_auto', 'afneembare_wasbare_bekleding'], 0],
];

// TODO: replace info texts with the Figma copy
const needs = [
  ['ruimte', 'veel ruimte', 'draagmand', 'Een ruime zitting en extra opbergruimte voor alles wat je onderweg nodig hebt.', ['extra_opbergruimte']],
  ['ondersteuning', 'meer ondersteuning', 'zitje', 'Een stevige zitting met veiligheidsbeugel die je kind goed ondersteunt.', ['uitneembare_veiligheidsbeugel', 'afneembare_wasbare_bekleding']],
  ['wandelen', 'veel wandelen', 'wielen', 'Grote, stevige wielen die overal over rijden, ook over zand en stoepranden.', ['zandstrand_geschikt', 'trap_stoeprandvriendelijk']],
  ['kort', 'korte afstanden', 'frame', 'Een lichte buggy die snel opvouwt en makkelijk in de auto past.', ['opvouwbaar', 'kan_in_auto']],
];

const theme = {
  background1: '#F4EFD7',
  background2: '#95CBBD',
  textOnBackground1: '#2F3130',
  textOnBackground2: '#2F3130',
  textOnButton: '#F4EFD7',
  accent1: '#E6496F',
  accent2: '#EDB74B',
};

const seed = db.transaction((passwordHash) => {
  db.exec('DELETE FROM rentals; DELETE FROM sessions; DELETE FROM buggies; DELETE FROM users; DELETE FROM needs; DELETE FROM settings;');

  db.prepare(`
    INSERT INTO users (role, first_name, last_name, name, password_hash)
    VALUES ('admin', 'Gwen', 'Admin', 'Gwen', ?)
  `).run(passwordHash);

  const insertVolunteer = db.prepare(`
    INSERT INTO users (role, first_name, last_name, code, municipality) VALUES ('vrijwilliger', ?, ?, ?, ?)
  `);
  for (const v of volunteers) insertVolunteer.run(...v);

  db.exec('UPDATE brands SET last_number = 0');
  for (const [name, type, brand, status, zone, maxWeightKg, maxRentalMonths, features, isNew] of buggies) {
    createBuggy({
      name, type, brand, status, zone, maxWeightKg, maxRentalMonths, features, isNew,
      compatibleWith: [], pricePerDay: 0,
    });
  }

  const insertNeed = db.prepare('INSERT INTO needs (id, label, category, info, features) VALUES (?, ?, ?, ?, ?)');
  for (const [id, label, category, info, features] of needs) {
    insertNeed.run(id, label, category, info, JSON.stringify(features));
  }

  setSetting('bufferDays', 15);
  setSetting('minimumPrice', 15.6);
  setSetting('theme', theme);
});

seed(await bcrypt.hash(env.admin.password, 12));
console.log('Seed complete');
