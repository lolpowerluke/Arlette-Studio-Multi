import crypto from 'node:crypto';
import db from '../config/db.js';

export const SESSION_DAYS = 7;

export async function createSession(userId) {
  const id = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await db.run('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)', id, userId, expiresAt);
  return id;
}

export function findSessionUser(id) {
  return db.get(`
    SELECT users.* FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.id = ? AND sessions.expires_at > ?
  `, id, new Date().toISOString());
}

export function deleteSession(id) {
  return db.run('DELETE FROM sessions WHERE id = ?', id);
}

/** Deletes expired sessions. Returns how many. */
export async function purgeExpiredSessions() {
  return (await db.run('DELETE FROM sessions WHERE expires_at <= ?', new Date().toISOString())).changes;
}

/** Logs a user out everywhere, except the session in `keepId` (the one making the request). */
export function deleteUserSessions(userId, keepId = '') {
  return db.run('DELETE FROM sessions WHERE user_id = ? AND id <> ?', userId, keepId);
}
