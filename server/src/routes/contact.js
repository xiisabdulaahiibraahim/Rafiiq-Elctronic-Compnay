import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { prisma } from '../utils/prisma.js';
import { DatabaseRateLimitStore } from '../utils/rateLimitStore.js';
import { asyncHandler } from '../utils/errors.js';
import { contactSchema } from '../schemas.js';

const router = Router();

const limiter = rateLimit({
  store: new DatabaseRateLimitStore('contact'),
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent. Try again later or use WhatsApp.', code: 'RATE_LIMITED' },
});

router.post(
  '/',
  limiter,
  asyncHandler(async (req, res) => {
    const { website, message, phone, ...data } = contactSchema.parse(req.body);
    if (!website) {
      await prisma.message.create({ data: { ...data, phone: phone || null, body: message } });
    }
    res.status(201).json({ ok: true });
  })
);

export default router;
