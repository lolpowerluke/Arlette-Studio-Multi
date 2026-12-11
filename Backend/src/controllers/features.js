import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import * as Features from '../models/features.js';
import { listBuggies } from '../models/buggies.js';

async function byId(find, req, label) {
  const item = await find(Number(req.params.id));
  if (!item) throw ApiError.notFound(`${label} niet gevonden`);
  return item;
}

// Categories

async function readCategory(body, id) {
  await validate(body, { name: (v) => !isNonEmptyString(v) && 'Naam is verplicht' });
  const name = body.name.trim();
  const existing = await Features.findCategoryByName(name);
  if (existing && existing.id !== id) throw ApiError.validation({ name: 'Deze categorie bestaat al' });
  return name;
}

export const listCategories = async (req, res) => res.json(await Features.listCategories());

export async function createCategory(req, res) {
  res.status(201).json(await Features.saveCategory(null, await readCategory(req.body)));
}

export async function updateCategory(req, res) {
  const category = await byId(Features.findCategory, req, 'Categorie');
  res.json(await Features.saveCategory(category.id, await readCategory(req.body, category.id)));
}

export async function removeCategory(req, res) {
  const category = await byId(Features.findCategory, req, 'Categorie');
  if ((await Features.listFeatures()).some((f) => f.categoryId === category.id)) {
    throw new ApiError('CONFLICT', 'Deze categorie heeft nog kenmerken');
  }
  await Features.deleteCategory(category.id);
  res.status(204).end();
}

// Features

async function readFeature(body, id) {
  await validate(body, {
    categoryId: async (v) => !(Number.isInteger(v) && (await Features.findCategory(v))) && 'Ongeldige categorie',
    label: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    info: (v) => v !== undefined && typeof v !== 'string' && 'Ongeldige uitleg',
  });
  const input = { categoryId: body.categoryId, label: body.label.trim(), info: (body.info ?? '').trim() };
  const existing = await Features.findFeatureByLabel(input.categoryId, input.label);
  if (existing && existing.id !== id) throw ApiError.validation({ label: 'Dit kenmerk bestaat al in deze categorie' });
  return input;
}

export const listFeatures = async (req, res) => res.json(await Features.listFeatures());

export async function createFeature(req, res) {
  res.status(201).json(await Features.saveFeature(null, await readFeature(req.body)));
}

export async function updateFeature(req, res) {
  const feature = await byId(Features.findFeature, req, 'Kenmerk');
  res.json(await Features.saveFeature(feature.id, await readFeature(req.body, feature.id)));
}

export async function removeFeature(req, res) {
  await Features.deleteFeature((await byId(Features.findFeature, req, 'Kenmerk')).id);
  res.status(204).end();
}

// Wizard: rank available buggies by matching features
export async function match(req, res) {
  await validate(req.body, { features: async (v) => !(await Features.isFeatureIdList(v)) && 'Kies geldige kenmerken' });
  const wanted = new Set(req.body.features);

  // Stable sort keeps newest first on equal scores
  const ranked = (await listBuggies({ statuses: ['beschikbaar'] }))
    .map((buggy) => ({ buggy, score: buggy.features.filter((f) => wanted.has(f)).length }))
    .sort((a, b) => b.score - a.score)
    .map(({ buggy }) => buggy);

  res.json({ match: ranked[0] ?? null, alsoSee: ranked.slice(1, 5) });
}
