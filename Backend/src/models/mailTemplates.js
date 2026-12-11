import { getSetting, setSetting } from './settings.js';
import { MAIL_TEMPLATES, PLACEHOLDERS } from '../constants/mailTemplates.js';

const SETTING = 'mailTemplates';
const PLACEHOLDER = /\{(\w+)\}/g;

const byKey = Object.fromEntries(MAIL_TEMPLATES.map((t) => [t.key, t]));
export const findDefault = (key) => byKey[key];

/** Every template with its current text, the default text and the placeholders it may use. */
export async function readTemplates() {
  const saved = (await getSetting(SETTING)) ?? {};
  return MAIL_TEMPLATES.map(({ key, group, moment, to, subject, body }) => ({
    key, moment, to,
    subject: saved[key]?.subject ?? subject,
    body: saved[key]?.body ?? body,
    custom: Boolean(saved[key]),
    defaultSubject: subject,
    defaultBody: body,
    placeholders: PLACEHOLDERS[group],
  }));
}

/** Current subject and body of one template. */
export async function getTemplate(key) {
  const saved = (await getSetting(SETTING)) ?? {};
  const fallback = byKey[key];
  return { subject: saved[key]?.subject ?? fallback.subject, body: saved[key]?.body ?? fallback.body };
}

/** Stores the text; `null` goes back to the default. */
export async function saveTemplate(key, text) {
  const saved = { ...((await getSetting(SETTING)) ?? {}) };
  if (text) saved[key] = { subject: text.subject, body: text.body };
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
