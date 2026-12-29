import { Router } from 'express';
import { asyncHandler, AppError } from '../../utils/errors.js';
import { getSection, updateSection } from '../../services/contentService.js';
import { originalContent, removeUnusedMedia } from '../../services/mediaService.js';
import { sectionSchemas, visibilitySchema } from '../../schemas.js';

const router = Router();

router.param('key', (_req, _res, next, key) => {
  next(Object.hasOwn(sectionSchemas, key) ? undefined : new AppError('Unknown section', 404, 'NOT_FOUND'));
});

router.get('/:key', asyncHandler(async (req, res) => res.json(await getSection(req.params.key))));

router.put(
  '/:key',
  asyncHandler(async (req, res) => {
    const { key } = req.params;
    const section = await updateSection(key, { content: sectionSchemas[key].parse(req.body) });
    await removeUnusedMedia();
    res.json(section);
  })
);

router.patch(
  '/:key/visibility',
  asyncHandler(async (req, res) => {
    res.json(await updateSection(req.params.key, visibilitySchema.parse(req.body)));
  })
);

router.post(
  '/:key/reset',
  asyncHandler(async (req, res) => {
    const { key } = req.params;
    const section = await updateSection(key, { content: await originalContent(key) });
    await removeUnusedMedia();
    res.json(section);
  })
);

export default router;
