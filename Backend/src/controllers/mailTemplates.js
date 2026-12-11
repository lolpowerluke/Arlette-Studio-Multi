import ApiError from '../utils/ApiError.js';
import { isNonEmptyString } from '../utils/validate.js';
import { findDefault, readTemplates, saveTemplate, unknownPlaceholders } from '../models/mailTemplates.js';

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
  const { subject, body } = req.body ?? {};
  const fields = {};
  for (const [name, value, max] of [['subject', subject, MAX_SUBJECT], ['body', body, MAX_BODY]]) {
    if (!isNonEmptyString(value)) fields[name] = name === 'subject' ? 'Onderwerp is verplicht' : 'Tekst is verplicht';
    else if (value.length > max) fields[name] = `Maximaal ${max} tekens`;
    else {
      const unknown = unknownPlaceholders(value, key);
      if (unknown.length) fields[name] = `Onbekend: ${unknown.map((n) => `{${n}}`).join(', ')}`;
    }
  }
  if (Object.keys(fields).length) throw ApiError.validation(fields);

  const fallback = findDefault(key);
  const text = { subject: subject.trim(), body: body.replace(/\s+$/, '') };
  // Same as the default: store nothing, so later default changes still apply
  await saveTemplate(key, text.subject === fallback.subject && text.body === fallback.body ? null : text);
  res.json(await one(key));
}

/** Back to the default text. */
export async function reset(req, res) {
  const key = templateKey(req);
  await saveTemplate(key, null);
  res.json(await one(key));
}
