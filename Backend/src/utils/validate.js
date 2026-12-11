import ApiError from './ApiError.js';

// Runs each rule, throws all failures at once
export async function validate(body, rules) {
  const fields = {};
  for (const [key, check] of Object.entries(rules)) {
    const message = await check(body?.[key], body);
    if (message) fields[key] = message;
  }
  if (Object.keys(fields).length) throw ApiError.validation(fields);
}

export const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
export const isPositiveNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
export const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v) => typeof v === 'string' && /^\+\d{11}$/.test(v); // e.g. +32470123456
export const isIsoDate = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
export const isHexColor = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
