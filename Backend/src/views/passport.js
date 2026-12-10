import { TYPE_LABELS } from '../constants/buggy.js';
import { listFeatures } from '../models/features.js';

const escape = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function renderPassport(buggy) {
  const features = (await listFeatures())
    .filter((f) => buggy.features.includes(f.id))
    .map((f) => `<li>${escape(f.label)}</li>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <title>Buggy paspoort – ${escape(buggy.name)}</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #2F3130; max-width: 640px; margin: 2rem auto; }
    .card { border: 2px solid #2F3130; border-radius: 12px; padding: 1.5rem 2rem; }
    h1 { margin: 0; }
    .brand { margin: .25rem 0 1rem; font-size: 1.2rem; }
    .code { font-family: monospace; font-size: 1.4rem; letter-spacing: .15em; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: .25rem 1rem; }
    dt { font-weight: 600; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <div class="card">
    <h1>${escape(buggy.name)}</h1>
    <p class="brand">${escape([buggy.brand, buggy.model].filter(Boolean).join(' '))}</p>
    <p>Buggy ID: <span class="code">${escape(buggy.code)}</span></p>
    <dl>
      <dt>Type</dt><dd>${escape(TYPE_LABELS[buggy.type] ?? buggy.type)}</dd>
      ${buggy.intakeId ? `<dt>Intake ID</dt><dd>${escape(buggy.intakeId)}</dd>` : ''}
      <dt>Zone</dt><dd>${escape(buggy.zone)}</dd>
      <dt>Max gewicht</dt><dd>${escape(buggy.maxWeightKg)} kg</dd>
      <dt>Max uitleentijd</dt><dd>${escape(buggy.maxRentalMonths)} maanden</dd>
    </dl>
    ${features ? `<h2>Kenmerken</h2><ul>${features}</ul>` : ''}
  </div>
</body>
</html>`;
}
