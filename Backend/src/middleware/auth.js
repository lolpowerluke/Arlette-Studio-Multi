import ApiError from '../utils/ApiError.js';
import { findSessionUser } from '../models/sessions.js';

export function readSid(req) {
  const header = req.headers.cookie ?? '';
  const match = header.match(/(?:^|;\s*)sid=([a-f0-9]{64})/);
  return match?.[1];
}

export async function loadUser(req, res, next) {
  const sid = readSid(req);
  req.user = sid ? await findSessionUser(sid) : undefined;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) throw new ApiError('UNAUTHENTICATED', 'Je bent niet ingelogd');
  next();
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) throw new ApiError('UNAUTHENTICATED', 'Je bent niet ingelogd');
    if (req.user.role !== role) throw new ApiError('FORBIDDEN', 'Geen toegang');
    next();
  };
}
