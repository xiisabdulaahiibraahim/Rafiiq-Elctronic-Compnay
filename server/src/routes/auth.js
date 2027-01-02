import { Router } from 'express';
import bcrypt from 'bcrypt';
import rateLimit from 'express-rate-limit';
import { prisma } from '../utils/prisma.js';
import { DatabaseRateLimitStore } from '../utils/rateLimitStore.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { requireAuth, readSession, startSession, endSession } from '../middleware/auth.js';
import { csrfTokenFor, requireCsrf } from '../middleware/csrf.js';
import { loginSchema, passwordSchema } from '../schemas.js';

const router = Router();

// Compared against when the username is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

const failedAttemptLimiter = (name) =>
  rateLimit({
    store: new DatabaseRateLimitStore(name),
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many failed attempts. Try again in 15 minutes.', code: 'RATE_LIMITED' },
  });

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const session = await readSession(req);
    if (!session) return res.json({ user: null });
    const { id, username } = session.user;
    res.json({ user: { id, username }, csrfToken: csrfTokenFor(session.sessionId) });
  })
);

router.post(
  '/login',
  failedAttemptLimiter('login'),
  asyncHandler(async (req, res) => {
    const { username, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { username } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw new AppError('Wrong username or password', 401, 'INVALID_CREDENTIALS');
    res.json(startSession(res, user));
  })
);

router.post('/logout', requireAuth, requireCsrf, (_req, res) => {
  endSession(res);
  res.json({ ok: true });
});

router.post(
  '/password',
  requireAuth,
  requireCsrf,
  failedAttemptLimiter('password'),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = passwordSchema.parse(req.body);
    if (!(await bcrypt.compare(currentPassword, req.user.passwordHash))) {
      throw new AppError('Current password is wrong', 400, 'WRONG_PASSWORD');
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash: await bcrypt.hash(newPassword, 12), tokenVersion: { increment: 1 } },
    });
    // Other devices are signed out; this one gets a fresh session.
    res.json(startSession(res, user));
  })
);

export default router;
