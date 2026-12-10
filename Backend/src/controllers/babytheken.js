import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString, isEmail } from '../utils/validate.js';
import * as Babytheken from '../models/babytheken.js';

async function readInput(body) {
  await validate(body, {
    name: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    email: (v) => !isEmail(v?.trim?.()) && 'Ongeldig e-mailadres',
    address: (v) => v !== undefined && typeof v !== 'string' && 'Adres moet tekst zijn',
  });
  return { name: body.name.trim(), email: body.email.trim(), address: (body.address ?? '').trim() };
}

async function getBabytheek(req) {
  const babytheek = await Babytheken.findBabytheek(Number(req.params.id));
  if (!babytheek) throw ApiError.notFound('Babytheek niet gevonden');
  return babytheek;
}

export async function list(req, res) {
  res.json(await Babytheken.listBabytheken());
}

export async function create(req, res) {
  res.status(201).json(await Babytheken.createBabytheek(await readInput(req.body)));
}

export async function update(req, res) {
  const { id } = await getBabytheek(req);
  res.json(await Babytheken.updateBabytheek(id, await readInput(req.body)));
}

export async function remove(req, res) {
  const { id } = await getBabytheek(req);
  await Babytheken.deleteBabytheek(id);
  res.status(204).end();
}
