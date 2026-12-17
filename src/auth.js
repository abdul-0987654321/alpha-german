import crypto from 'crypto';
import { config } from './config.js';

const SESSION_COOKIE_NAME = 'alpha_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

/**
 * Parse Cookie header into a key-value map.
 */
export function parseCookies(req) {
  const header = req.headers?.cookie;
  const cookies = {};
  if (!header) return cookies;

  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

/**
 * Sign arbitrary JSON payload with HMAC-SHA256.
 */
export function signData(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', config.auth.sessionSecret)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

/**
 * Verify and decode an HMAC-SHA256 signed token.
 */
export function verifySignedData(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const data = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', config.auth.sessionSecret)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function timingSafePasswordEqual(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string' || !expected) {
    return false;
  }
  const hashInput = crypto.createHash('sha256').update(input, 'utf8').digest();
  const hashExpected = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(hashInput, hashExpected);
}

function isSecureRequest(req) {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  return typeof proto === 'string' && proto.split(',')[0].trim() === 'https';
}

export function formatCookie(name, value, { maxAgeSeconds, req, httpOnly = true } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'SameSite=Lax'];
  if (httpOnly) parts.push('HttpOnly');
  if (typeof maxAgeSeconds === 'number') parts.push(`Max-Age=${maxAgeSeconds}`);
  if (req && isSecureRequest(req)) parts.push('Secure');
  return parts.join('; ');
}

export function isAuthenticated(req) {
  if (!config.auth.password) return false;
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  const session = verifySignedData(token);
  return Boolean(session && session.v === 1);
}

export function requireAuth(req, res, next) {
  if (isAuthenticated(req)) {
    return next();
  }
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'Bitte melden Sie sich erneut an.' });
  }
  return res.redirect('/login');
}

export function handleLogin(req, res) {
  if (!config.auth.password) {
    return res.status(500).json({
      error: 'Dashboard-Passwort ist auf dem Server noch nicht konfiguriert (DASHBOARD_PASSWORD).',
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!timingSafePasswordEqual(password, config.auth.password)) {
    return res.status(401).json({
      error: 'Das eingegebene Passwort ist leider nicht korrekt.',
    });
  }

  const token = signData({
    v: 1,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  });

  res.setHeader(
    'Set-Cookie',
    formatCookie(SESSION_COOKIE_NAME, token, {
      maxAgeSeconds: Math.floor(SESSION_TTL_MS / 1000),
      req,
    })
  );
  return res.json({ ok: true });
}

export function handleLogout(req, res) {
  res.setHeader(
    'Set-Cookie',
    formatCookie(SESSION_COOKIE_NAME, '', {
      maxAgeSeconds: 0,
      req,
    })
  );
  return res.json({ ok: true });
}
