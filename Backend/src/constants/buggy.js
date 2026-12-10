export const BUGGY_STATUSES = [
  'beschikbaar',
  'gereserveerd',    // ordered, waiting to be prepped and picked up
  'uitgeleend',
  'te_inspecteren',  // back from a family, not checked yet
  'te_herstellen',   // needs repair and/or cleaning (needs_repair / needs_cleaning)
  'in_reparatie',
  'af_te_schrijven', // a technieker proposes scrapping, an admin decides
  'afgeschreven',    // scrapped by an admin, deleted after SCRAPPED_RETENTION_DAYS
];

// Statuses the buggy form may set by hand; the others come from the rental and inspection flow
export const MANUAL_STATUSES = ['beschikbaar', 'te_herstellen', 'in_reparatie'];

// Statuses with a rental in progress: the buggy can't be scrapped or edited out of them
export const RENTED_STATUSES = ['gereserveerd', 'uitgeleend'];

// Scrapped buggies stay this long (an admin can still undo), then a daily job deletes them
export const SCRAPPED_RETENTION_DAYS = 3;

// The only status a buggy can be lent out in, and the only one volunteers see
export const LENDABLE_STATUS = 'beschikbaar';

// Seeded into buggy_types; admins manage them afterwards
export const BUGGY_TYPES = ['plooibuggy', 'onderstel', 'draagmand', 'zitje'];

export const BUGGY_COLORS = ['beige', 'blauw', 'bruin', 'grijs', 'groen', 'oranje', 'multi'];

export const SEAT_TYPES = ['tegen_rijrichting', 'met_rijrichting', 'omkeerbaar'];

// Seeded into the brands table; admins can add/rename/remove afterwards
export const DEFAULT_BRANDS = [
  'ABC Design', 'Bébéconfort', 'Bugaboo', 'Dreambee', 'Chic4baby', 'Chicco', 'Cybex',
  'Ergobaby', 'Graco', 'Joolz', 'Little Dutch', 'Maxi Cosi', 'McClaren', 'Mountain buggy',
  'Mutsy', 'Pericles', 'Quinny', 'Thule', 'Topmark',
];

// Always 3 chars; others get derived ones
export const BRAND_SHORTS = {
  'ABC Design': 'ABC', 'Bébéconfort': 'BBC', Bugaboo: 'BUG', Dreambee: 'DRB', Chic4baby: 'C4B',
  Chicco: 'CHI', Cybex: 'CYB', Ergobaby: 'ERG', Graco: 'GRA', Joolz: 'JOO', 'Little Dutch': 'LDU',
  'Maxi Cosi': 'MCO', McClaren: 'MCL', 'Mountain buggy': 'MBU', Mutsy: 'MUT', Pericles: 'PER',
  Quinny: 'QUI', Thule: 'THU', Topmark: 'TOP',
};
