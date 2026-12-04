export const BUGGY_STATUSES = ['beschikbaar', 'uitgeleend', 'te_herstellen', 'in_reparatie'];

export const BUGGY_FEATURES = [
  'zandstrand_geschikt',
  'uitneembare_veiligheidsbeugel',
  'trap_stoeprandvriendelijk',
  'opvouwbaar',
  'kan_in_auto',
  'extra_opbergruimte',
  'afneembare_wasbare_bekleding',
];

export const FEATURE_LABELS = {
  zandstrand_geschikt: 'Geschikt voor zandstrand',
  uitneembare_veiligheidsbeugel: 'Uitneembare veiligheidsbeugel',
  trap_stoeprandvriendelijk: 'Trap- en stoeprandvriendelijk',
  opvouwbaar: 'Opvouwbaar',
  kan_in_auto: 'Past in de auto',
  extra_opbergruimte: 'Extra opbergruimte',
  afneembare_wasbare_bekleding: 'Afneembare, wasbare bekleding',
};

// Statuses a volunteer may never see
export const HIDDEN_FOR_VOLUNTEER = ['te_herstellen', 'in_reparatie'];

// Seeded into buggy_types; admins manage them afterwards
export const BUGGY_TYPES = ['plooibuggy', 'onderstel', 'draagmand', 'zitje'];

export const BUGGY_COLORS = ['beige', 'blauw', 'bruin', 'grijs', 'groen', 'oranje', 'multi'];

export const SEAT_TYPES = ['tegen_rijrichting', 'met_rijrichting', 'omkeerbaar'];

export const TYPE_LABELS = {
  plooibuggy: 'Plooibuggy',
  onderstel: 'Onderstel',
  draagmand: 'Draagmand',
  zitje: 'Zitje',
};

// Seeded into the brands table; admins can add/rename/remove afterwards
export const DEFAULT_BRANDS = [
  'ABC Design', 'Bébéconfort', 'Bugaboo', 'Dreambee', 'Chic4baby', 'Chicco', 'Cybex',
  'Ergobaby', 'Graco', 'Joolz', 'Little Dutch', 'Maxi Cosi', 'McClaren', 'Mountain buggy',
  'Mutsy', 'Pericles', 'Quinny', 'Thule', 'Topmark',
];

// Short codes for buggy IDs; others get derived ones
export const BRAND_SHORTS = {
  'ABC Design': 'ABC', 'Bébéconfort': 'BBC', Bugaboo: 'BUG', Dreambee: 'DRB', Chic4baby: 'C4B',
  Chicco: 'CHI', Cybex: 'CYB', Ergobaby: 'ERG', Graco: 'GRA', Joolz: 'JOO', 'Little Dutch': 'LD',
  'Maxi Cosi': 'MC', McClaren: 'MCL', 'Mountain buggy': 'MB', Mutsy: 'MUT', Pericles: 'PER',
  Quinny: 'QUI', Thule: 'THU', Topmark: 'TOP',
};
