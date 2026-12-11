import ApiError from '../utils/ApiError.js';
import { isNonEmptyString } from '../utils/validate.js';
import { findDefault, readTemplates, saveTemplate, sortRecipients, unknownPlaceholders } from '../models/mailTemplates.js';
import { RECIPIENTS } from '../constants/mailTemplates.js';

const MAX_SUBJECT = 200;
const MAX_BODY = 10_000;

const one = async (key) => (await readTemplates()).find((t) => t.key === key);

function templateKey(req) {
  if (!findDefault(req.params.key)) throw ApiError.notFound('E-mail niet gevonden');
  return req.params.key;
}

export async function list(req, res) {
  res.json(await readTemplates());
}

export async function update(req, res) {
  const key = templateKey(req);
  const { to, subject, body } = req.body ?? {};
  const fields = {};
  // An empty list is allowed: the mail is then not sent
  if (!Array.isArray(to) || !to.every((who) => RECIPIENTS.includes(who))) fields.to = 'Kies ontvangers uit klant, babytheek en Arlette';
  for (const [name, value, max] of [['subject', subject, MAX_SUBJECT], ['body', body, MAX_BODY]]) {
    if (!isNonEmptyString(value)) fields[name] = name === 'subject' ? 'Onderwerp is verplicht' : 'Tekst is verplicht';
    else if (value.length > max) fields[name] = `Maximaal ${max} tekens`;
    else {
      const unknown = unknownPlaceholders(value, key);
      if (unknown.length) fields[name] = `Onbekende gegevens: ${unknown.map((n) => `{${n}}`).join(', ')}`;
    }
  }
  if (Object.keys(fields).length) throw ApiError.validation(fields);

  const fallback = findDefault(key);
  const text = { to: sortRecipients(to), subject: subject.trim(), body: body.replace(/\s+$/, '') };
  // Same as the default: store nothing, so later default changes still apply
  const isDefault = text.subject === fallback.subject && text.body === fallback.body
    && text.to.join() === sortRecipients(fallback.to).join();
  await saveTemplate(key, isDefault ? null : text);
  res.json(await one(key));
}

/** Back to the default text. */
export async function reset(req, res) {
  const key = templateKey(req);
  await saveTemplate(key, null);
  res.json(await one(key));
}
