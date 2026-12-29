import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { getPublicContent } from '../services/contentService.js';

const router = Router();

router.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const content = await getPublicContent();
    res.json(content);
  })
);

export default router;
