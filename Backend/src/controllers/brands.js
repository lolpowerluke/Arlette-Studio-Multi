import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import * as Brands from '../models/brands.js';
import { defaultShort } from '../utils/codes.js';

// Short is optional; derived from the name when missing
function readInput(body, id) {
  validate(body, {
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    short: (v) =>
      v !== undefined && !(typeof v === 'string' && /^[a-zA-Z0-9]{1,3}$/.test(v.trim())) &&
      'Afkorting moet precies 3 letters of cijfers zijn',
  });
  const name = body.name.trim();
  if (body.short === undefined) {
    const current = id && Brands.findBrand(id).short;
    return { name, short: current ?? defaultShort(name, (s) => Brands.shortTaken(s, id)) };
  }
  const short = body.short.trim().toUpperCase();
  if (Brands.shortTaken(short, id)) throw ApiError.validation({ short: 'Deze afkorting is al in gebruik' });
  return { name, short };
}

function assertUnique(name, id) {
  const existing = Brands.findBrandByName(name);
  if (existing && existing.id !== id) {
    throw ApiError.validation({ name: 'Dit merk bestaat al' });
  }
}

function getBrand(req) {
  const brand = Brands.findBrand(Number(req.params.id));
  if (!brand) throw ApiError.notFound('Merk niet gevonden');
  return brand;
}

export function list(req, res) {
  res.json(Brands.listBrands());
}

export function create(req, res) {
  const { name, short } = readInput(req.body);
  assertUnique(name);
  res.status(201).json(Brands.createBrand(name, short));
}

export function update(req, res) {
  const brand = getBrand(req);
  const { name, short } = readInput(req.body, brand.id);
  assertUnique(name, brand.id);
  res.json(Brands.updateBrand(brand.id, name, short));
}

export function remove(req, res) {
  const brand = getBrand(req);
  if (Brands.brandInUse(brand.name)) {
    throw new ApiError('CONFLICT', 'Dit merk wordt nog door een buggy gebruikt');
  }
  Brands.deleteBrand(brand.id);
  res.status(204).end();
}
