import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import * as Brands from '../models/brands.js';

function readName(body) {
  validate(body, { name: (v) => !isNonEmptyString(v) && 'Naam is verplicht' });
  return body.name.trim();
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
  const name = readName(req.body);
  assertUnique(name);
  res.status(201).json(Brands.createBrand(name));
}

export function update(req, res) {
  const brand = getBrand(req);
  const name = readName(req.body);
  assertUnique(name, brand.id);
  res.json(Brands.renameBrand(brand.id, name));
}

export function remove(req, res) {
  const brand = getBrand(req);
  if (Brands.brandInUse(brand.name)) {
    throw new ApiError('CONFLICT', 'Dit merk wordt nog door een buggy gebruikt');
  }
  Brands.deleteBrand(brand.id);
  res.status(204).end();
}
