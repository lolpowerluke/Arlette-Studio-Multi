import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import * as Brands from '../models/brands.js';
import { defaultShort } from '../utils/codes.js';

// Short is optional; derived from the name when missing
async function readInput(body, id) {
  await validate(body, {
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    short: (v) =>
      v !== undefined && !(typeof v === 'string' && /^[a-zA-Z0-9]{1,3}$/.test(v.trim())) &&
      'Afkorting moet precies 3 letters of cijfers zijn',
  });
  const name = body.name.trim();
  if (body.short === undefined) {
    const current = id && (await Brands.findBrand(id)).short;
    const taken = await Brands.takenShorts(id);
    return { name, short: current ?? defaultShort(name, (s) => taken.has(s)) };
  }
  const short = body.short.trim().toUpperCase();
  if ((await Brands.takenShorts(id)).has(short)) throw ApiError.validation({ short: 'Deze afkorting is al in gebruik' });
  return { name, short };
}

async function assertUnique(name, id) {
  const existing = await Brands.findBrandByName(name);
  if (existing && existing.id !== id) {
    throw ApiError.validation({ name: 'Dit merk bestaat al' });
  }
}

async function getBrand(req) {
  const brand = await Brands.findBrand(Number(req.params.id));
  if (!brand) throw ApiError.notFound('Merk niet gevonden');
  return brand;
}

export async function list(req, res) {
  res.json(await Brands.listBrands());
}

export async function create(req, res) {
  const { name, short } = await readInput(req.body);
  await assertUnique(name);
  res.status(201).json(await Brands.createBrand(name, short));
}

export async function update(req, res) {
  const brand = await getBrand(req);
  const { name, short } = await readInput(req.body, brand.id);
  await assertUnique(name, brand.id);
  res.json(await Brands.updateBrand(brand.id, name, short));
}

export async function remove(req, res) {
  const brand = await getBrand(req);
  if (await Brands.brandInUse(brand.name)) {
    throw new ApiError('CONFLICT', 'Dit merk wordt nog door een buggy gebruikt');
  }
  await Brands.deleteBrand(brand.id);
  res.status(204).end();
}
