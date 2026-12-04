import bcrypt from 'bcrypt';
import env from '../utils/env.js';
import db, { migrate } from '../config/db.js';
import { setSetting } from '../models/settings.js';
import { uniqueCode } from '../utils/codes.js';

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
  ['Belino Prima', 'AroTeam', 'beschikbaar', '1A', 15, 12, ['opvouwbaar', 'kan_in_auto', 'extra_opbergruimte'], 1],
  ['Oxford Cabin Lightweight Travel Stroller', 'Maxi-Cosi', 'beschikbaar', '1B', 22, 12, ['opvouwbaar', 'kan_in_auto', 'trap_stoeprandvriendelijk'], 0],
  ['Lara 2', 'Maxi-Cosi', 'uitgeleend', '1A', 22, 6, ['opvouwbaar', 'kan_in_auto'], 0],
  ['Fame', 'Joie', 'beschikbaar', '2A', 15, 12, ['uitneembare_veiligheidsbeugel', 'afneembare_wasbare_bekleding'], 1],
  ['Mytrax', 'Joie', 'beschikbaar', '2A', 22, 12, ['zandstrand_geschikt', 'trap_stoeprandvriendelijk', 'extra_opbergruimte'], 0],
  ['Fox 5', 'Bugaboo', 'beschikbaar', '2B', 22, 24, ['zandstrand_geschikt', 'trap_stoeprandvriendelijk', 'extra_opbergruimte', 'afneembare_wasbare_bekleding'], 0],
  ['Butterfly', 'Bugaboo', 'te_herstellen', '3A', 22, 12, ['opvouwbaar', 'kan_in_auto', 'uitneembare_veiligheidsbeugel'], 0],
  ['Balios S Lux', 'Cybex', 'beschikbaar', '3A', 22, 12, ['trap_stoeprandvriendelijk', 'afneembare_wasbare_bekleding', 'extra_opbergruimte'], 1],
  ['Eezy S Twist+ 2', 'Cybex', 'in_reparatie', '3B', 22, 6, ['opvouwbaar', 'uitneembare_veiligheidsbeugel'], 0],
  ['Breeze', 'Thule', 'beschikbaar', '3B', 22, 12, ['opvouwbaar', 'kan_in_auto', 'afneembare_wasbare_bekleding'], 0],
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

  const insertBuggy = db.prepare(`
    INSERT INTO buggies (code, name, brand, status, zone, max_weight_kg, max_rental_months, features, is_new)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertBrand = db.prepare('INSERT OR IGNORE INTO brands (name) VALUES (?)');
  for (const [name, brand, status, zone, weight, months, features, isNew] of buggies) {
    insertBrand.run(brand);
    const code = uniqueCode(db, 'buggies', 'code', 10);
    insertBuggy.run(code, name, brand, status, zone, weight, months, JSON.stringify(features), isNew);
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
