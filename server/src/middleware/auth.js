import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { config } from '../config.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { prisma } from '../utils/prisma.js';
import { csrfTokenFor } from './csrf.js';

const COOKIE_NAME = 'rafiiq_token';
const SESSION_HOURS = 8;

const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: 'strict',
  path: '/',
};

/** Sets the session cookie and returns what the client needs to know about the session. */
export function startSession(res, user) {
  const sessionId = randomUUID();
  const token = jwt.sign({ sub: user.id, ver: user.tokenVersion }, config.jwtSecret, {
    expiresIn: `${SESSION_HOURS}h`,
    jwtid: sessionId,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_HOURS * 3600 * 1000 });
  return { user: { id: user.id, username: user.username }, csrfToken: csrfTokenFor(sessionId) };
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export async function readSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.tokenVersion !== payload.ver) return null;
  return { user, sessionId: payload.jti };
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const session = await readSession(req);
  if (!session) throw new AppError('Your session has ended. Please log in again.', 401, 'UNAUTHORIZED');
  req.user = session.user;
  req.sessionId = session.sessionId;
  next();
});
