import { getSetting, setSetting } from './settings.js';
import { MAIL_TEMPLATES, PLACEHOLDERS, RECIPIENTS } from '../constants/mailTemplates.js';

const SETTING = 'mailTemplates';
const PLACEHOLDER = /\{(\w+)\}/g;

const byKey = Object.fromEntries(MAIL_TEMPLATES.map((t) => [t.key, t]));
export const findDefault = (key) => byKey[key];

/** Recipients in a fixed order, without doubles. */
export const sortRecipients = (to) => RECIPIENTS.filter((who) => to.includes(who));

const current = (saved, { key, to, subject, body }) => ({
  to: saved[key]?.to ?? to,
  subject: saved[key]?.subject ?? subject,
  body: saved[key]?.body ?? body,
});

/** Every template with its current recipients and text, the defaults and the placeholders it may use. */
export async function readTemplates() {
  const saved = (await getSetting(SETTING)) ?? {};
  return MAIL_TEMPLATES.map((t) => ({
    key: t.key,
    moment: t.moment,
    ...current(saved, t),
    custom: Boolean(saved[t.key]),
    defaultTo: t.to,
    defaultSubject: t.subject,
    defaultBody: t.body,
    placeholders: PLACEHOLDERS[t.group],
  }));
}

/** Current recipients, subject and body of one template. */
export async function getTemplate(key) {
  return current((await getSetting(SETTING)) ?? {}, byKey[key]);
}

/** Stores recipients and text; `null` goes back to the default. */
export async function saveTemplate(key, text) {
  const saved = { ...((await getSetting(SETTING)) ?? {}) };
  if (text) saved[key] = { to: text.to, subject: text.subject, body: text.body };
  else delete saved[key];
  await setSetting(SETTING, saved);
}

/** Placeholders in `text` that the template's group does not know. */
export function unknownPlaceholders(text, key) {
  const known = PLACEHOLDERS[byKey[key].group];
  return [...new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1]).filter((name) => !(name in known)))];
}

/** Fills in {naam}; an unknown or empty value becomes "". */
export const render = (text, values) => text.replace(PLACEHOLDER, (_, name) => values[name] ?? '');
