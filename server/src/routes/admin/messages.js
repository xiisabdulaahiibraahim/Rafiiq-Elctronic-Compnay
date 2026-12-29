import { Router } from 'express';
import { prisma } from '../../utils/prisma.js';
import { asyncHandler } from '../../utils/errors.js';
import { readSchema } from '../../schemas.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 500 }));
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = readSchema.parse(req.body);
    res.json(await prisma.message.update({ where: { id: req.params.id }, data }));
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.message.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  })
);

export default router;
