import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { typePrefix } from '../utils/codes.js';
import * as Types from '../models/types.js';

// Prefix = first 2 letters, must be unique
async function readInput(body, id) {
  await validate(body, {
    name: (v) => !(isNonEmptyString(v) && typePrefix(v).length === 2) && 'Naam moet minstens 2 letters hebben',
  });
  const name = body.name.trim();
  const existing = await Types.findTypeByName(name);
  if (existing && existing.id !== id) throw ApiError.validation({ name: 'Dit type bestaat al' });

  const prefix = typePrefix(name);
  if (await Types.prefixTaken(prefix, id)) {
    throw ApiError.validation({ name: `Een ander type begint al met "${prefix}"` });
  }
  return { name, prefix };
}

async function getType(req) {
  const type = await Types.findType(Number(req.params.id));
  if (!type) throw ApiError.notFound('Type niet gevonden');
  return type;
}

export async function list(req, res) {
  res.json(await Types.listTypes());
}

export async function create(req, res) {
  const { name, prefix } = await readInput(req.body);
  res.status(201).json(await Types.createType(name, prefix));
}

export async function update(req, res) {
  const type = await getType(req);
  const { name, prefix } = await readInput(req.body, type.id);
  res.json(await Types.updateType(type.id, name, prefix));
}

export async function remove(req, res) {
  const type = await getType(req);
  if (await Types.typeInUse(type.name)) {
    throw new ApiError('CONFLICT', 'Dit type wordt nog door een buggy gebruikt');
  }
  await Types.deleteType(type.id);
  res.status(204).end();
}
