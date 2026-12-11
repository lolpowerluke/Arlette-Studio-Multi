// The rental-flow mails. Admins edit subject and body ("Overzicht Website" → E-mails); what they save is
// stored in the `mailTemplates` setting, keyed like below. A template never saved uses its default here.
// Admins also pick who receives each mail.
// {naam} in a text is replaced when the mail is sent; only the placeholders of the template's group are allowed.
//
// Flow: Arlette supplies the buggy to the babytheek of the volunteer who ordered; the klant gets it there.

/** Placeholder → what it holds, per group. */
export const PLACEHOLDERS = {
  order: {
    reservering: 'Nummer van de reservering',
    klant: 'Naam van de klant',
    email: 'E-mailadres van de klant',
    telefoon: 'Telefoonnummer van de klant',
    babytheek: 'Naam van de babytheek',
    babytheekAdres: 'Adres van de babytheek',
    vrijwilliger: 'Vrijwilliger die de reservering maakte',
    totaal: 'Totaalprijs',
    bon: 'Overzicht van de reservering: elke buggy met periode en prijs, plus het totaal',
  },
  rental: {
    reservering: 'Nummer van de reservering',
    klant: 'Naam van de klant',
    email: 'E-mailadres van de klant',
    telefoon: 'Telefoonnummer van de klant',
    babytheek: 'Naam van de babytheek',
    babytheekAdres: 'Adres van de babytheek',
    buggy: 'Naam van de buggy',
    code: 'Code van de buggy',
    startdatum: 'Eerste dag van de huur',
    einddatum: 'Laatste dag van de huur',
  },
};

/** Who can receive a mail. */
export const RECIPIENTS = ['klant', 'babytheek', 'arlette'];

/** In page order. `to`: who receives it by default (admins can change it; none = not sent). */
export const MAIL_TEMPLATES = [
  {
    key: 'order_klant', group: 'order', moment: 'Reservering gemaakt', to: ['klant'],
    subject: 'Bevestiging reservering #{reservering}',
    body: 'Beste {klant},\n\nWe hebben je reservering goed ontvangen. Hieronder vind je een overzicht.\n\n{bon}\n\n'
      + 'Dit overzicht is geen factuur. Je hoort van {babytheek} wanneer je de buggy kan ophalen.\n\nArlette',
  },
  {
    key: 'order_staff', group: 'order', moment: 'Reservering gemaakt', to: ['babytheek', 'arlette'],
    subject: 'Nieuwe reservering #{reservering} ({babytheek})',
    body: 'Nieuwe reservering #{reservering} via {vrijwilliger} voor {klant} ({email}, {telefoon}).\n\n{bon}',
  },
  {
    key: 'klaar_klant', group: 'rental', moment: 'Klaar om opgehaald te worden', to: ['klant'],
    subject: 'Je buggy wordt klaargezet',
    body: 'Beste {klant},\n\nDe buggy {buggy} ({code}) is klaargemaakt en gaat binnenkort naar {babytheek}. '
      + 'Je hoort van de babytheek wanneer je hem kan ophalen.\n\nArlette',
  },
  {
    key: 'klaar_babytheek', group: 'rental', moment: 'Klaar om opgehaald te worden', to: ['babytheek'],
    subject: 'Buggy {code} staat klaar bij Arlette',
    body: 'De buggy {buggy} ({code}) voor {klant} (reservering #{reservering}) staat klaar om opgehaald te worden bij Arlette.',
  },
  {
    key: 'opgehaald_klant', group: 'rental', moment: 'Opgehaald', to: ['klant'],
    subject: 'Je buggy is onderweg naar {babytheek}',
    body: 'Beste {klant},\n\nDe buggy {buggy} ({code}) is opgehaald bij Arlette en gaat naar {babytheek} ({babytheekAdres}). '
      + 'Je huurperiode loopt van {startdatum} tot {einddatum}.\n\nVeel plezier!\nArlette',
  },
  {
    key: 'opgehaald_staff', group: 'rental', moment: 'Opgehaald', to: ['babytheek', 'arlette'],
    subject: 'Buggy {code} is vertrokken bij Arlette',
    body: 'De buggy {buggy} ({code}) is opgehaald voor {klant} (reservering #{reservering}). Verwachte terugkeer: {einddatum}.',
  },
  {
    key: 'terug_klant', group: 'rental', moment: 'Terug bij Arlette', to: ['klant'],
    subject: 'Je buggy is terug bij Arlette',
    body: 'Beste {klant},\n\nDe buggy {buggy} ({code}) is goed terug bij Arlette. Bedankt om hem te gebruiken!\n\nArlette',
  },
  {
    key: 'terug_staff', group: 'rental', moment: 'Terug bij Arlette', to: ['babytheek', 'arlette'],
    subject: 'Buggy {code} is terug bij Arlette',
    body: 'De buggy {buggy} ({code}) van {klant} (reservering #{reservering}) is terug bij Arlette en wordt geïnspecteerd.',
  },
  {
    key: 'released_babytheek', group: 'rental', moment: 'Inspectie OK', to: ['babytheek'],
    subject: 'Buggy {code} is goedgekeurd',
    body: 'De buggy {buggy} ({code}) is na de uitlening aan {klant} gekeurd en in orde.',
  },
  {
    key: 'geannuleerd_klant', group: 'rental', moment: 'Geannuleerd', to: ['klant'],
    subject: 'Je reservering van buggy {code} is geannuleerd',
    body: 'Beste {klant},\n\nDe reservering van de buggy {buggy} ({code}) van {startdatum} tot {einddatum} is geannuleerd. '
      + 'Vragen? Neem contact op met {babytheek}.\n\nArlette',
  },
  {
    key: 'geannuleerd_staff', group: 'rental', moment: 'Geannuleerd', to: ['babytheek', 'arlette'],
    subject: 'Reservering buggy {code} geannuleerd',
    body: 'De reservering #{reservering} van de buggy {buggy} ({code}) voor {klant} ({startdatum} tot {einddatum}) is geannuleerd.',
  },
];

export const MAIL_TEMPLATE_KEYS = MAIL_TEMPLATES.map((t) => t.key);
