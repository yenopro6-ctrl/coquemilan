// Authentification : mots de passe hachés avec scrypt, sessions en base,
// cookie httpOnly et protection CSRF par vérification d'origine.
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { all, get, run, randomUUID } from './db.js';

export const SESSION_COOKIE = 'nox_session';
const SESSION_TTL_DAYS = 30;
const SCRYPT_KEYLEN = 64;

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(derived, expected);
}

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export function createSession(userId, userAgent = '') {
  const token = randomBytes(32).toString('base64url');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  run(
    `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      randomUUID(),
      userId,
      hashToken(token),
      now.toISOString(),
      expires.toISOString(),
      String(userAgent).slice(0, 200),
    ],
  );
  return { token, expires };
}

export function deleteSession(token) {
  if (!token) return;
  run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
}

export function deleteExpiredSessions() {
  run('DELETE FROM sessions WHERE expires_at < ?', [new Date().toISOString()]);
}

export function userFromToken(token) {
  if (!token || typeof token !== 'string') return null;
  const row = get(
    `SELECT u.id, u.name, u.email, u.bio, u.goal, u.avatar_color, u.created_at, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`,
    [hashToken(token)],
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }
  return row;
}

export function cookieOptions() {
  const secure = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

// Attache req.user (ou null) à chaque requête.
export function attachUser(req, _res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  req.sessionToken = token || null;
  req.user = userFromToken(token);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  next();
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio || '',
    goal: user.goal || '',
    avatarColor: user.avatar_color || 'indigo',
    createdAt: user.created_at,
    initials: initialsOf(user.name),
  };
}

function initialsOf(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'N'
  );
}

// Abonnement Premium actif (essai ou payé).
export function activeSubscription(userId) {
  if (!userId) return null;
  const row = get(
    `SELECT * FROM subscriptions
     WHERE user_id = ? AND status IN ('trial', 'active')
     ORDER BY created_at DESC LIMIT 1`,
    [userId],
  );
  if (!row) return null;
  if (row.ends_at && new Date(row.ends_at).getTime() < Date.now()) return null;
  return row;
}

export function isPremium(userId) {
  return Boolean(activeSubscription(userId));
}

export function latestSubscriptionRequest(userId) {
  if (!userId) return null;
  return (
    get(
      `SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [userId],
    ) || null
  );
}

export function subscriptionSummary(userId) {
  const active = activeSubscription(userId);
  const latest = latestSubscriptionRequest(userId);
  return {
    premium: Boolean(active),
    active: active
      ? { plan: active.plan, cycle: active.cycle, status: active.status, endsAt: active.ends_at }
      : null,
    request: latest && latest.status === 'pending'
      ? { plan: latest.plan, cycle: latest.cycle, status: latest.status, createdAt: latest.created_at }
      : null,
  };
}

export function countSessions(userId) {
  const row = get('SELECT COUNT(*) AS total FROM sessions WHERE user_id = ?', [userId]);
  return row?.total ?? 0;
}

export function listSessions(userId) {
  return all(
    'SELECT id, created_at, expires_at, user_agent FROM sessions WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
  );
}
