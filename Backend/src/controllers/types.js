import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import { typePrefix } from '../utils/codes.js';
import * as Types from '../models/types.js';

// Prefix = first 2 letters, must be unique
function readInput(body, id) {
  validate(body, {
    name: (v) => !(isNonEmptyString(v) && typePrefix(v).length === 2) && 'Naam moet minstens 2 letters hebben',
  });
  const name = body.name.trim();
  const existing = Types.findTypeByName(name);
  if (existing && existing.id !== id) throw ApiError.validation({ name: 'Dit type bestaat al' });

  const prefix = typePrefix(name);
  if (Types.prefixTaken(prefix, id)) {
    throw ApiError.validation({ name: `Een ander type begint al met "${prefix}"` });
  }
  return { name, prefix };
}

function getType(req) {
  const type = Types.findType(Number(req.params.id));
  if (!type) throw ApiError.notFound('Type niet gevonden');
  return type;
}

export function list(req, res) {
  res.json(Types.listTypes());
}

export function create(req, res) {
  const { name, prefix } = readInput(req.body);
  res.status(201).json(Types.createType(name, prefix));
}

export function update(req, res) {
  const type = getType(req);
  const { name, prefix } = readInput(req.body, type.id);
  res.json(Types.updateType(type.id, name, prefix));
}

export function remove(req, res) {
  const type = getType(req);
  if (Types.typeInUse(type.name)) {
    throw new ApiError('CONFLICT', 'Dit type wordt nog door een buggy gebruikt');
  }
  Types.deleteType(type.id);
  res.status(204).end();
}
