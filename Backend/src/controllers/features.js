import ApiError from '../utils/ApiError.js';
import { validate, isNonEmptyString } from '../utils/validate.js';
import * as Features from '../models/features.js';
import { listBuggies } from '../models/buggies.js';

function byId(find, req, label) {
  const item = find(Number(req.params.id));
  if (!item) throw ApiError.notFound(`${label} niet gevonden`);
  return item;
}

// Categories

function readCategory(body, id) {
  validate(body, { name: (v) => !isNonEmptyString(v) && 'Naam is verplicht' });
  const name = body.name.trim();
  const existing = Features.findCategoryByName(name);
  if (existing && existing.id !== id) throw ApiError.validation({ name: 'Deze categorie bestaat al' });
  return name;
}

export const listCategories = (req, res) => res.json(Features.listCategories());

export function createCategory(req, res) {
  res.status(201).json(Features.saveCategory(null, readCategory(req.body)));
}

export function updateCategory(req, res) {
  const category = byId(Features.findCategory, req, 'Categorie');
  res.json(Features.saveCategory(category.id, readCategory(req.body, category.id)));
}

export function removeCategory(req, res) {
  const category = byId(Features.findCategory, req, 'Categorie');
  if (Features.listFeatures().some((f) => f.categoryId === category.id)) {
    throw new ApiError('CONFLICT', 'Deze categorie heeft nog kenmerken');
  }
  Features.deleteCategory(category.id);
  res.status(204).end();
}

// Features

function readFeature(body, id) {
  validate(body, {
    categoryId: (v) => !Features.findCategory(v) && 'Ongeldige categorie',
    label: (v) => !isNonEmptyString(v) && 'Naam is verplicht',
    info: (v) => v !== undefined && typeof v !== 'string' && 'Ongeldige uitleg',
  });
  const input = { categoryId: body.categoryId, label: body.label.trim(), info: (body.info ?? '').trim() };
  const existing = Features.findFeatureByLabel(input.categoryId, input.label);
  if (existing && existing.id !== id) throw ApiError.validation({ label: 'Dit kenmerk bestaat al in deze categorie' });
  return input;
}

export const listFeatures = (req, res) => res.json(Features.listFeatures());

export function createFeature(req, res) {
  res.status(201).json(Features.saveFeature(null, readFeature(req.body)));
}

export function updateFeature(req, res) {
  const feature = byId(Features.findFeature, req, 'Kenmerk');
  res.json(Features.saveFeature(feature.id, readFeature(req.body, feature.id)));
}

export function removeFeature(req, res) {
  Features.deleteFeature(byId(Features.findFeature, req, 'Kenmerk').id);
  res.status(204).end();
}

// Wizard: rank available buggies by matching features
export function match(req, res) {
  validate(req.body, { features: (v) => !Features.isFeatureIdList(v) && 'Kies geldige kenmerken' });
  const wanted = new Set(req.body.features);

  // Stable sort keeps newest first on equal scores
  const ranked = listBuggies({ statuses: ['beschikbaar'] })
    .map((buggy) => ({ buggy, score: buggy.features.filter((f) => wanted.has(f)).length }))
    .sort((a, b) => b.score - a.score)
    .map(({ buggy }) => buggy);

  res.json({ match: ranked[0] ?? null, alsoSee: ranked.slice(1, 5) });
}
