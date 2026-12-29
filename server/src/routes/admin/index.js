import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireCsrf } from '../../middleware/csrf.js';
import { asyncHandler } from '../../utils/errors.js';
import { getOverview } from '../../services/contentService.js';
import { uploadSingle, saveImage } from '../../services/mediaService.js';
import { listSchemas } from '../../schemas.js';
import { listRouter } from './list.js';
import sectionsRouter from './sections.js';
import messagesRouter from './messages.js';

const router = Router();

// Everything below needs a signed-in admin.
router.use(requireAuth, requireCsrf);

router.get('/overview', asyncHandler(async (_req, res) => res.json(await getOverview())));
router.use('/sections', sectionsRouter);
router.use('/messages', messagesRouter);
router.post(
  '/media',
  uploadSingle,
  asyncHandler(async (req, res) => res.status(201).json(await saveImage(req.file)))
);

router.use('/services', listRouter('service', listSchemas.services));
router.use('/projects', listRouter('project', listSchemas.projects));
router.use('/team', listRouter('teamMember', listSchemas.team));
for (const sectionKey of ['process', 'values', 'industries', 'whyUs']) {
  router.use(`/items/${sectionKey}`, listRouter('sectionItem', listSchemas.items, { sectionKey }));
}

export default router;
