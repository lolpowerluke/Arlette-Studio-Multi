import db from '../config/db.js';
import { validate } from '../utils/validate.js';
import { serializeNeed } from '../utils/serialize.js';
import { listBuggies } from '../models/buggies.js';

const allNeeds = () => db.prepare('SELECT * FROM needs ORDER BY rowid').all().map(serializeNeed);

export function list(req, res) {
  res.json(allNeeds());
}

export function match(req, res) {
  const needs = allNeeds();
  const ids = new Set(needs.map((n) => n.id));

  validate(req.body, {
    needs: (v) =>
      !(Array.isArray(v) && v.every((id) => ids.has(id))) && 'Kies geldige noden',
  });

  const wanted = new Set(
    needs.filter((n) => req.body.needs.includes(n.id)).flatMap((n) => n.features)
  );

  // Stable sort keeps newest first on equal scores
  const ranked = listBuggies({ statuses: ['beschikbaar'] })
    .map((buggy) => ({ buggy, score: buggy.features.filter((f) => wanted.has(f)).length }))
    .sort((a, b) => b.score - a.score)
    .map(({ buggy }) => buggy);

  res.json({ match: ranked[0] ?? null, alsoSee: ranked.slice(1, 5) });
}
