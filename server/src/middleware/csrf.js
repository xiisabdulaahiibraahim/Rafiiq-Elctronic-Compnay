import { createHmac, timingSafeEqual } from 'crypto';
import { config } from '../config.js';
import { AppError } from '../utils/errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Rejects state-changing requests that a browser sends from another website. */
export function checkOrigin(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) {
    return req.get('sec-fetch-site') === 'cross-site' ? next(forbidden()) : next();
  }
  const sameOrigin = origin === `${req.protocol}://${req.get('host')}`;
  return sameOrigin || config.clientOrigins.includes(origin) ? next() : next(forbidden());
}

/** The token is tied to one session, so it stops working when that session ends. */
export function csrfTokenFor(sessionId) {
  return createHmac('sha256', config.csrfSecret).update(sessionId).digest('hex');
}

/** Use after requireAuth. */
export function requireCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const sent = Buffer.from(req.get('x-csrf-token') || '');
  const expected = Buffer.from(csrfTokenFor(req.sessionId));
  if (sent.length !== expected.length || !timingSafeEqual(sent, expected)) return next(forbidden());
  next();
}

function forbidden() {
  return new AppError('Request blocked for security. Reload the page and try again.', 403, 'CSRF_ERROR');
}
