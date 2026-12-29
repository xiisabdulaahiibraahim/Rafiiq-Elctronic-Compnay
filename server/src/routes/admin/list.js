import { Router } from 'express';
import { prisma } from '../../utils/prisma.js';
import { asyncHandler, AppError } from '../../utils/errors.js';
import { removeUnusedMedia } from '../../services/mediaService.js';
import { reorderSchema } from '../../schemas.js';

/**
 * Create, read, update, delete and reorder for one table.
 * `scope` limits the routes to some of its rows, e.g. { sectionKey: 'process' }.
 */
export function listRouter(model, schema, scope = {}) {
  const router = Router();
  const table = prisma[model];
  const findAll = () =>
    table.findMany({ where: scope, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });

  router.get('/', asyncHandler(async (_req, res) => res.json(await findAll())));

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const item = await table.findFirst({ where: { ...scope, id: req.params.id } });
      if (!item) throw new AppError('This item no longer exists', 404, 'NOT_FOUND');
      res.json(item);
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const data = schema.parse(req.body);
      const { _max } = await table.aggregate({ where: scope, _max: { sortOrder: true } });
      const item = await table.create({
        data: { ...data, ...scope, sortOrder: (_max.sortOrder ?? -1) + 1 },
      });
      res.status(201).json(item);
    })
  );

  router.post(
    '/reorder',
    asyncHandler(async (req, res) => {
      const { orderedIds } = reorderSchema.parse(req.body);
      const current = new Set((await findAll()).map((item) => item.id));
      const sameItems =
        new Set(orderedIds).size === current.size &&
        orderedIds.length === current.size &&
        orderedIds.every((id) => current.has(id));
      if (!sameItems) {
        throw new AppError('The list has changed. Reload the page and try again.', 409, 'CONFLICT');
      }
      await prisma.$transaction(
        orderedIds.map((id, sortOrder) => table.update({ where: { id }, data: { sortOrder } }))
      );
      res.json(await findAll());
    })
  );

  router.put(
    '/:id',
    asyncHandler(async (req, res) => {
      const data = schema.parse(req.body);
      const item = await table.update({ where: { id: req.params.id, ...scope }, data });
      await removeUnusedMedia();
      res.json(item);
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      await table.delete({ where: { id: req.params.id, ...scope } });
      await removeUnusedMedia();
      res.json({ ok: true });
    })
  );

  return router;
}
