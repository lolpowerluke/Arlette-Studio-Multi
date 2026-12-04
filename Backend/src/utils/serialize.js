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

export function serializeBuggy(row) {
  return {
    id: row.id,
    code: row.code,
    intakeId: row.intake_id,
    name: row.name,
    type: row.type,
    brand: row.brand,
    model: row.model,
    color: row.color,
    seatType: row.seat_type,
    status: row.status,
    zone: row.zone,
    maxWeightKg: row.max_weight_kg,
    maxRentalMonths: row.max_rental_months,
    features: JSON.parse(row.features),
    compatibleWith: JSON.parse(row.compatible_with),
    pricePerDay: row.price_per_day,
    description: row.description,
    images: JSON.parse(row.images),
    isNew: Boolean(row.is_new),
    createdAt: row.created_at,
  };
}

export function serializeNeed(row) {
  return { ...toCamel(row), features: JSON.parse(row.features) };
}
