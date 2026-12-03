const toCamelKey = (key) => key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

export function toCamel(row) {
  if (!row) return row;
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [toCamelKey(k), v]));
}

export function serializeUser(row) {
  return { id: row.id, role: row.role, firstName: row.first_name, lastName: row.last_name };
}

export function serializeVolunteer(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    code: row.code,
    municipality: row.municipality,
    photo: row.photo,
  };
}

export function serializeAdmin(row) {
  return { id: row.id, firstName: row.first_name, lastName: row.last_name, name: row.name };
}

export function serializeBuggy(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    brand: row.brand,
    status: row.status,
    zone: row.zone,
    maxWeightKg: row.max_weight_kg,
    maxRentalMonths: row.max_rental_months,
    features: JSON.parse(row.features),
    images: JSON.parse(row.images),
    isNew: Boolean(row.is_new),
    createdAt: row.created_at,
  };
}

export function serializeNeed(row) {
  return { ...toCamel(row), features: JSON.parse(row.features) };
}
